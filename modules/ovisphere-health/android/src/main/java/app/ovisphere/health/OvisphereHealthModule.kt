package app.ovisphere.health

import expo.modules.kotlin.Promise
import expo.modules.kotlin.activityresult.AppContextActivityResultLauncher
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Android side of the OvisphereHealth read-only health bridge (Health Connect). */
class OvisphereHealthModule : Module() {
  private lateinit var permissionLauncher: AppContextActivityResultLauncher<ArrayList<String>, Set<String>>

  override fun definition() = ModuleDefinition {
    Name("OvisphereHealth")

    RegisterActivityContracts {
      permissionLauncher = registerForActivityResult(HealthPermissionContract())
    }

    AsyncFunction("isAvailable") {
      val context = appContext.reactContext
      context != null && HealthConnectReader.isAvailable(context)
    }

    AsyncFunction("requestPermissions") { promise: Promise ->
      val context = appContext.reactContext
      if (context == null || !HealthConnectReader.isAvailable(context)) {
        promise.resolve(false)
      } else {
        // Only read permissions are requested. The system dialog shows the data types.
        permissionLauncher.launch(ArrayList(HealthConnectReader.READ_PERMISSIONS)) { granted ->
          promise.resolve(HealthConnectReader.hasAllReadPermissions(granted))
        }
      }
    }

    AsyncFunction("readReadings") { sinceISO: String ->
      val context = appContext.reactContext
      if (context == null) {
        emptyList<Map<String, Any>>()
      } else {
        HealthConnectReader.readReadings(context, sinceISO)
      }
    }
  }
}
