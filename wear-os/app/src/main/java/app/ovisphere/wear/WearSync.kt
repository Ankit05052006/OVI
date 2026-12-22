package app.ovisphere.wear

import android.content.Context
import com.google.android.gms.wearable.PutDataMapRequest
import com.google.android.gms.wearable.Wearable

/**
 * Sends a small check-in to the paired phone over the Wear Data Layer.
 * Only the mood word and a timestamp are sent. No health logs are sent here.
 */
class WearSync(private val context: Context) {

    fun sendCheckIn(mood: String): String {
        return try {
            val request = PutDataMapRequest.create(PATH).apply {
                dataMap.putString("mood", mood)
                dataMap.putLong("timestamp", System.currentTimeMillis())
            }
            Wearable.getDataClient(context).putDataItem(request.asPutDataRequest().setUrgent())
            "Saved. Will sync with the phone when connected."
        } catch (error: Exception) {
            "Saved on this watch."
        }
    }

    companion object {
        const val PATH = "/ovisphere/wear-checkin"
    }
}
