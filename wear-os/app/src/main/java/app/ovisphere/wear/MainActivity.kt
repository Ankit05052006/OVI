package app.ovisphere.wear

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val Ink = Color(0xFF1A1B1F)
private val Panel = Color(0xFF2B2D33)
private val Cream = Color(0xFFF5F1E8)
private val Warm = Color(0xFFF2C078)

private data class MoodChoice(val id: String, val label: String)

private val MOODS = listOf(
    MoodChoice("good", "Good"),
    MoodChoice("okay", "Okay"),
    MoodChoice("tired", "Tired"),
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val prefs = getSharedPreferences("ovisphere", MODE_PRIVATE)
        val sync = WearSync(applicationContext)
        setContent {
            MaterialTheme(
                colorScheme = darkColorScheme(
                    primary = Warm,
                    onPrimary = Ink,
                    background = Ink,
                    onBackground = Cream,
                    surface = Panel,
                    onSurface = Cream,
                ),
            ) {
                var mood by remember { mutableStateOf(prefs.getString("last_mood", null)) }
                var status by remember {
                    mutableStateOf(prefs.getString("last_status", "Your check-in stays on this watch."))
                }
                Surface(modifier = Modifier.fillMaxSize(), color = Ink) {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Text("Ovisphere", style = MaterialTheme.typography.titleMedium)
                        Text(
                            text = "How are you right now?",
                            fontSize = 13.sp,
                            textAlign = TextAlign.Center,
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            for (choice in MOODS) {
                                Button(
                                    onClick = {
                                        mood = choice.id
                                        val nextStatus = sync.sendCheckIn(choice.id)
                                        prefs.edit()
                                            .putString("last_mood", choice.id)
                                            .putString("last_status", nextStatus)
                                            .apply()
                                        status = nextStatus
                                    },
                                    shape = RoundedCornerShape(18.dp),
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = if (mood == choice.id) Warm else Panel,
                                        contentColor = if (mood == choice.id) Ink else Cream,
                                    ),
                                ) {
                                    Text(choice.label, fontSize = 12.sp)
                                }
                            }
                        }
                        Text(
                            text = status ?: "",
                            fontSize = 11.sp,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }
                }
            }
        }
    }
}
