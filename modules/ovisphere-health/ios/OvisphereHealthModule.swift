import ExpoModulesCore
import HealthKit

/// iOS side of the OvisphereHealth read-only health bridge (HealthKit).
/// Only read types are requested. Data stays on the phone in the app's encrypted store.
public class OvisphereHealthModule: Module {
  private let store = HKHealthStore()

  private var readTypes: Set<HKObjectType> {
    var types = Set<HKObjectType>()
    if let steps = HKObjectType.quantityType(forIdentifier: .stepCount) {
      types.insert(steps)
    }
    if let heartRate = HKObjectType.quantityType(forIdentifier: .heartRate) {
      types.insert(heartRate)
    }
    if let sleep = HKObjectType.categoryType(forIdentifier: .sleepAnalysis) {
      types.insert(sleep)
    }
    types.insert(HKObjectType.workoutType())
    return types
  }

  public func definition() -> ModuleDefinition {
    Name("OvisphereHealth")

    AsyncFunction("isAvailable") { () -> Bool in
      HKHealthStore.isHealthDataAvailable()
    }

    AsyncFunction("requestPermissions") { (promise: Promise) in
      guard HKHealthStore.isHealthDataAvailable() else {
        promise.resolve(false)
        return
      }
      // Read-only: toShare is empty, so the app never writes to HealthKit.
      self.store.requestAuthorization(toShare: [], read: self.readTypes) { success, _ in
        promise.resolve(success)
      }
    }

    AsyncFunction("readReadings") { (sinceISO: String, promise: Promise) in
      guard HKHealthStore.isHealthDataAvailable() else {
        promise.resolve([])
        return
      }
      self.readReadings(sinceISO: sinceISO) { readings in
        promise.resolve(readings)
      }
    }
  }

  private func isoDay(_ date: Date, calendar: Calendar) -> String {
    let formatter = DateFormatter()
    formatter.calendar = Calendar(identifier: .gregorian)
    formatter.locale = Locale(identifier: "en_US_POSIX")
    formatter.timeZone = calendar.timeZone
    formatter.dateFormat = "yyyy-MM-dd"
    return formatter.string(from: date)
  }

  private func parseDay(_ iso: String, calendar: Calendar) -> Date? {
    let formatter = DateFormatter()
    formatter.calendar = Calendar(identifier: .gregorian)
    formatter.locale = Locale(identifier: "en_US_POSIX")
    formatter.timeZone = calendar.timeZone
    formatter.dateFormat = "yyyy-MM-dd"
    return formatter.date(from: iso)
  }

  private func readReadings(sinceISO: String, completion: @escaping ([[String: Any]]) -> Void) {
    let calendar = Calendar.current
    let today = calendar.startOfDay(for: Date())
    let fallback = calendar.date(byAdding: .day, value: -6, to: today) ?? today
    let since = parseDay(sinceISO, calendar: calendar).map { calendar.startOfDay(for: $0) } ?? fallback
    let end = Date()
    let predicate = HKQuery.predicateForSamples(withStart: since, end: end, options: [])
    let group = DispatchGroup()

    var stepsByDay: [Date: Int] = [:]
    var sleepByDay: [Date: Int] = [:]
    var heartByDay: [Date: Int] = [:]
    var exerciseByDay: [Date: Int] = [:]

    // Steps: daily sum.
    if let stepsType = HKObjectType.quantityType(forIdentifier: .stepCount) {
      group.enter()
      let query = HKStatisticsCollectionQuery(
        quantityType: stepsType,
        quantitySamplePredicate: predicate,
        options: .cumulativeSum,
        anchorDate: since,
        intervalComponents: DateComponents(day: 1)
      )
      query.initialResultsHandler = { _, collection, _ in
        collection?.enumerateStatistics(from: since, to: end) { statistics, _ in
          guard let sum = statistics.sumQuantity() else { return }
          let value = Int(sum.doubleValue(for: .count()).rounded())
          if value >= 1 && value <= 200000 {
            let day = calendar.startOfDay(for: statistics.startDate)
            stepsByDay[day, default: 0] += value
          }
        }
        group.leave()
      }
      store.execute(query)
    }

    // Sleep: minutes per day, counted on the wake date. Values 1, 3, 4 and 5 are
    // asleep (legacy), core, deep and REM.
    if let sleepType = HKObjectType.categoryType(forIdentifier: .sleepAnalysis) {
      group.enter()
      let query = HKSampleQuery(
        sampleType: sleepType,
        predicate: predicate,
        limit: HKObjectQueryNoLimit,
        sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: true)]
      ) { _, samples, _ in
        let asleepValues: Set<Int> = [1, 3, 4, 5]
        for case let sample as HKCategorySample in samples ?? [] {
          guard asleepValues.contains(sample.value) else { continue }
          let minutes = Int((sample.endDate.timeIntervalSince(sample.startDate) / 60).rounded())
          guard minutes > 0 else { continue }
          let day = calendar.startOfDay(for: sample.endDate)
          sleepByDay[day, default: 0] += minutes
        }
        group.leave()
      }
      store.execute(query)
    }

    // Heart rate: latest sample of each day.
    if let heartType = HKObjectType.quantityType(forIdentifier: .heartRate) {
      group.enter()
      let unit = HKUnit.count().unitDivided(by: .minute())
      let query = HKSampleQuery(
        sampleType: heartType,
        predicate: predicate,
        limit: HKObjectQueryNoLimit,
        sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)]
      ) { _, samples, _ in
        for case let sample as HKQuantitySample in samples ?? [] {
          let day = calendar.startOfDay(for: sample.startDate)
          if heartByDay[day] != nil { continue }
          let value = Int(sample.quantity.doubleValue(for: unit).rounded())
          if value >= 20 && value <= 260 {
            heartByDay[day] = value
          }
        }
        group.leave()
      }
      store.execute(query)
    }

    // Exercise: workout minutes per day.
    group.enter()
    let workoutQuery = HKSampleQuery(
      sampleType: HKObjectType.workoutType(),
      predicate: predicate,
      limit: HKObjectQueryNoLimit,
      sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: true)]
    ) { _, samples, _ in
      for case let workout as HKWorkout in samples ?? [] {
        let minutes = Int((workout.endDate.timeIntervalSince(workout.startDate) / 60).rounded())
        guard minutes > 0 else { continue }
        let day = calendar.startOfDay(for: workout.startDate)
        exerciseByDay[day, default: 0] += minutes
      }
      group.leave()
    }
    store.execute(workoutQuery)

    group.notify(queue: .main) {
      var readings: [[String: Any]] = []
      for (day, total) in stepsByDay {
        readings.append([
          "metric": "steps",
          "dateISO": self.isoDay(day, calendar: calendar),
          "value": min(max(total, 1), 200000),
        ])
      }
      for (day, total) in sleepByDay {
        readings.append([
          "metric": "sleep",
          "dateISO": self.isoDay(day, calendar: calendar),
          "value": min(max(total, 1), 1440),
        ])
      }
      for (day, value) in heartByDay {
        readings.append([
          "metric": "heartRate",
          "dateISO": self.isoDay(day, calendar: calendar),
          "value": value,
        ])
      }
      for (day, total) in exerciseByDay {
        readings.append([
          "metric": "exercise",
          "dateISO": self.isoDay(day, calendar: calendar),
          "value": min(max(total, 1), 1440),
        ])
      }
      completion(readings)
    }
  }
}
