package app.ovisphere.health

import android.content.Context
import android.content.Intent
import androidx.health.connect.client.PermissionController
import expo.modules.kotlin.activityresult.AppContextActivityResultContract

/**
 * Health Connect permission dialog contract.
 * The input is an ArrayList because the Expo contract input must be Serializable.
 */
internal class HealthPermissionContract :
  AppContextActivityResultContract<ArrayList<String>, Set<String>> {

  override fun createIntent(context: Context, input: ArrayList<String>): Intent {
    return PermissionController.createRequestPermissionResultContract()
      .createIntent(context, input.toSet())
  }

  override fun parseResult(input: ArrayList<String>, resultCode: Int, intent: Intent?): Set<String> {
    return PermissionController.createRequestPermissionResultContract()
      .parseResult(resultCode, intent)
  }
}
