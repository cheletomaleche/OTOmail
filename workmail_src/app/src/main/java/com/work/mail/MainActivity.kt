package com.work.mail

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { MaterialTheme { Surface(Modifier.fillMaxSize()) { App() } } }
    }
}

enum class Screen { INBOX, READ, COMPOSE, SETTINGS }

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun App() {
    val ctx = LocalContext.current
    val store = remember { Store(ctx) }
    var cfg by remember { mutableStateOf(store.load()) }
    var screen by remember { mutableStateOf(if (cfg.user.isBlank()) Screen.SETTINGS else Screen.INBOX) }
    var mails by remember { mutableStateOf<List<MailItem>>(emptyList()) }
    var current by remember { mutableStateOf<MailItem?>(null) }
    var loading by remember { mutableStateOf(false) }
    val snack = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    fun refresh() = scope.launch {
        loading = true
        try { mails = withContext(Dispatchers.IO) { MailService.fetchInbox(cfg) } }
        catch (e: Exception) { snack.showSnackbar("收信失敗：${e.message}") }
        loading = false
    }
    LaunchedEffect(Unit) { if (cfg.user.isNotBlank()) refresh() }

    Scaffold(
        snackbarHost = { SnackbarHost(snack) },
        topBar = {
            TopAppBar(title = { Text("Work Mail") }, actions = {
                if (screen == Screen.INBOX) {
                    TextButton(onClick = { refresh() }) { Text("重新整理") }
                    TextButton(onClick = { screen = Screen.COMPOSE }) { Text("寫信") }
                    TextButton(onClick = { screen = Screen.SETTINGS }) { Text("設定") }
                } else TextButton(onClick = { screen = Screen.INBOX }) { Text("返回") }
            })
        }
    ) { pad ->
        Box(Modifier.padding(pad).fillMaxSize()) {
            when (screen) {
                Screen.INBOX -> {
                    if (loading) LinearProgressIndicator(Modifier.fillMaxWidth())
                    LazyColumn {
                        items(mails) { m ->
                            ListItem(
                                headlineContent = { Text(m.subject, maxLines = 1) },
                                supportingContent = { Text(m.from, maxLines = 1) },
                                modifier = Modifier.clickable { current = m; screen = Screen.READ }
                            )
                            HorizontalDivider()
                        }
                    }
                }
                Screen.READ -> current?.let {
                    Column(Modifier.padding(16.dp).verticalScroll(rememberScrollState())) {
                        Text(it.subject, style = MaterialTheme.typography.titleLarge)
                        Text("寄件者：${it.from}"); Text(it.date)
                        Spacer(Modifier.height(12.dp)); Text(it.body)
                    }
                }
                Screen.COMPOSE -> ComposeScreen(cfg, snack) { screen = Screen.INBOX }
                Screen.SETTINGS -> SettingsScreen(cfg) { cfg = it; store.save(it); screen = Screen.INBOX; refresh() }
            }
        }
    }
}

@Composable
fun ComposeScreen(cfg: Config, snack: SnackbarHostState, done: () -> Unit) {
    var to by remember { mutableStateOf("") }
    var subject by remember { mutableStateOf("") }
    var body by remember { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    Column(Modifier.padding(16.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedTextField(to, { to = it }, label = { Text("收件者（多人用逗號）") }, modifier = Modifier.fillMaxWidth(),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email))
        OutlinedTextField(subject, { subject = it }, label = { Text("主旨" ) }, modifier = Modifier.fillMaxWidth())
        OutlinedTextField(body, { body = it }, label = { Text("內容") }, modifier = Modifier.fillMaxWidth().height(260.dp))
        Button(enabled = !sending && to.isNotBlank(), onClick = {
            scope.launch {
                sending = true
                try {
                    withContext(Dispatchers.IO) { MailService.send(cfg, to, subject, body) }
                    snack.showSnackbar("已寄出"); done()
                } catch (e: Exception) { snack.showSnackbar("寄信失敗：${e.message}") }
                sending = false
            }
        }) { Text(if (sending) "寄送中…" else "寄出") }
    }
}

@Composable
fun SecPicker(label: String, value: Sec, onChange: (Sec) -> Unit) {
    Column {
        Text(label)
        Row { Sec.values().forEach { s ->
            Row(Modifier.clickable { onChange(s) }, verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                RadioButton(value == s, { onChange(s) })
                Text(when (s) { Sec.NONE -> "無"; Sec.STARTTLS -> "STARTTLS"; Sec.SSL -> "SSL/TLS" })
                Spacer(Modifier.width(8.dp))
            }
        } }
    }
}

@Composable
fun SettingsScreen(initial: Config, onSave: (Config) -> Unit) {
    var c by remember { mutableStateOf(initial) }
    Column(Modifier.padding(16.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedTextField(c.user, { c = c.copy(user = it) }, label = { Text("帳號（完整信箱）") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(c.pass, { c = c.copy(pass = it) }, label = { Text("密碼") }, modifier = Modifier.fillMaxWidth(),
            singleLine = true, visualTransformation = PasswordVisualTransformation())
        Text("收信 (POP3)", style = MaterialTheme.typography.titleMedium)
        OutlinedTextField(c.inHost, { c = c.copy(inHost = it.trim()) }, label = { Text("伺服器") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(c.inPort.toString(), { c = c.copy(inPort = it.toIntOrNull() ?: 0) }, label = { Text("埠") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true)
        SecPicker("加密", c.inSec) { c = c.copy(inSec = it) }
        Text("寄信 (SMTP)", style = MaterialTheme.typography.titleMedium)
        OutlinedTextField(c.outHost, { c = c.copy(outHost = it.trim()) }, label = { Text("伺服器") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
        OutlinedTextField(c.outPort.toString(), { c = c.copy(outPort = it.toIntOrNull() ?: 0) }, label = { Text("埠（常用 25 / 2525）") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true)
        SecPicker("加密", c.outSec) { c = c.copy(outSec = it) }
        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            Checkbox(c.outAuth, { c = c.copy(outAuth = it) }); Text("SMTP 需要驗證")
        }
        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            Checkbox(c.trustAll, { c = c.copy(trustAll = it) }); Text("信任自簽憑證（啟用加密時）")
        }
        Button(onClick = { onSave(c) }, enabled = c.user.isNotBlank()) { Text("儲存並收信") }
    }
}
