package app.ovisphere.health

import android.content.Context
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import kotlinx.coroutines.runBlocking
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.format.DateTimeParseException

/**
 * Reads the last 7 days of steps, sleep, heart rate and exercise from Health Connect.
 * Only read permissions are used. Nothing is sent to a server or written to logs.
 */
internal object HealthConnectReader {
  val READ_PERMISSIONS: Set<String> = setOf(
    HealthPermission.getReadPermission(StepsRecord::class),
    HealthPermission.getReadPermission(SleepSessionRecord::class),
    HealthPermission.getReadPermission(HeartRateRecord::class),
    HealthPermission.getReadPermission(ExerciseSessionRecord::class)
  )

  fun isAvailable(context: Context): Boolean =
    HealthConnectClient.getSdkStatus(context) == HealthConnectClient.SDK_AVAILABLE

  fun hasAllReadPermissions(granted: Set<String>): Boolean =
    granted.containsAll(READ_PERMISSIONS)

  fun readReadings(context: Context, sinceISO: String): List<Map<String, Any>> {
    if (!isAvailable(context)) return emptyList()
    val client = HealthConnectClient.getOrCreate(context)
    return runBlocking {
      val granted = client.permissionController.getGrantedPermissions()
      if (!hasAllReadPermissions(granted)) return@runBlocking emptyList<Map<String, Any>>()

      val zone = ZoneId.systemDefault()
      val today = LocalDate.now(zone)
      val since = parseDate(sinceISO) ?: today.minusDays(6)
      val start = since.atStartOfDay(zone).toInstant()
      val end = Instant.now()
      val readings = mutableListOf<Map<String, Any>>()

      // Steps: daily sum.
      val stepsByDay = mutableMapOf<LocalDate, Long>()
      for (record in readAll<StepsRecord>(client, start, end)) {
        val day = record.startTime.atZone(zone).toLocalDate()
        stepsByDay[day] = (stepsByDay[day] ?: 0L) + record.count
      }
      for ((day, total) in stepsByDay) {
        val value = total.coerceAtMost(200000L).toInt()
        if (value >= 1) readings.add(reading("steps", day, value))
      }

      // Sleep: minutes per day, counted on the wake date.
      val sleepByDay = mutableMapOf<LocalDate, Long>()
      for (session in readAll<SleepSessionRecord>(client, start, end)) {
        val minutes = Duration.between(session.startTime, session.endTime).toMinutes()
        if (minutes <= 0) continue
        val day = session.endTime.atZone(zone).toLocalDate()
        sleepByDay[day] = (sleepByDay[day] ?: 0L) + minutes
      }
      for ((day, minutes) in sleepByDay) {
        readings.add(reading("sleep", day, minutes.coerceIn(1L, 1440L).toInt()))
      }

      // Heart rate: latest sample of each day.
      val latestHeartByDay = mutableMapOf<LocalDate, Pair<Instant, Long>>()
      for (record in readAll<HeartRateRecord>(client, start, end)) {
        for (sample in record.samples) {
          if (sample.beatsPerMinute <= 0) continue
          val day = sample.time.atZone(zone).toLocalDate()
          val current = latestHeartByDay[day]
          if (current == null || sample.time.isAfter(current.first)) {
            latestHeartByDay[day] = sample.time to sample.beatsPerMinute
          }
        }
      }
      for ((day, sample) in latestHeartByDay) {
        val value = sample.second.toInt()
        if (value in 20..260) readings.add(reading("heartRate", day, value))
      }

      // Exercise: minutes per day.
      val exerciseByDay = mutableMapOf<LocalDate, Long>()
      for (session in readAll<ExerciseSessionRecord>(client, start, end)) {
        val minutes = Duration.between(session.startTime, session.endTime).toMinutes()
        if (minutes <= 0) continue
        val day = session.startTime.atZone(zone).toLocalDate()
        exerciseByDay[day] = (exerciseByDay[day] ?: 0L) + minutes
      }
      for ((day, minutes) in exerciseByDay) {
        readings.add(reading("exercise", day, minutes.coerceIn(1L, 1440L).toInt()))
      }

      readings
    }
  }

  private suspend inline fun <reified T : Record> readAll(
    client: HealthConnectClient,
    start: Instant,
    end: Instant
  ): List<T> {
    val all = mutableListOf<T>()
    var pageToken: String? = null
    do {
      val response = client.readRecords(
        ReadRecordsRequest(
          recordType = T::class,
          timeRangeFilter = TimeRangeFilter.between(start, end),
          pageToken = pageToken
        )
      )
      all.addAll(response.records)
      pageToken = response.pageToken
    } while (pageToken != null)
    return all
  }

  private fun reading(metric: String, day: LocalDate, value: Int): Map<String, Any> =
    mapOf(
      "metric" to metric,
      "dateISO" to day.format(DateTimeFormatter.ISO_LOCAL_DATE),
      "value" to value
    )

  private fun parseDate(value: String): LocalDate? =
    try {
      LocalDate.parse(value)
    } catch (error: DateTimeParseException) {
      null
    }
}
