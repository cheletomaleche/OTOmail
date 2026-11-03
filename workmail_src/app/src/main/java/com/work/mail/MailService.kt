package com.work.mail

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import java.util.Properties
import javax.mail.*
import javax.mail.internet.InternetAddress
import javax.mail.internet.MimeMessage

enum class Sec { NONE, STARTTLS, SSL }

data class Config(
    val user: String = "",
    val pass: String = "",
    val inHost: String = "otogarment.com",
    val inPort: Int = 110,
    val inSec: Sec = Sec.NONE,
    val outHost: String = "otogarment.com",
    val outPort: Int = 25,
    val outSec: Sec = Sec.NONE,
    val outAuth: Boolean = true,
    val trustAll: Boolean = true
)

data class MailItem(val subject: String, val from: String, val date: String, val body: String)

/** 帳密以 Android Keystore 加密儲存 */
class Store(ctx: Context) {
    private val sp = EncryptedSharedPreferences.create(
        ctx, "mail_cfg",
        MasterKey.Builder(ctx).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build(),
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )
    fun load(): Config {
        val d = Config()
        return Config(
            sp.getString("user", d.user)!!, sp.getString("pass", d.pass)!!,
            sp.getString("inHost", d.inHost)!!, sp.getInt("inPort", d.inPort),
            Sec.valueOf(sp.getString("inSec", d.inSec.name)!!),
            sp.getString("outHost", d.outHost)!!, sp.getInt("outPort", d.outPort),
            Sec.valueOf(sp.getString("outSec", d.outSec.name)!!),
            sp.getBoolean("outAuth", d.outAuth), sp.getBoolean("trustAll", d.trustAll)
        )
    }
    fun save(c: Config) = sp.edit()
        .putString("user", c.user).putString("pass", c.pass)
        .putString("inHost", c.inHost).putInt("inPort", c.inPort).putString("inSec", c.inSec.name)
        .putString("outHost", c.outHost).putInt("outPort", c.outPort).putString("outSec", c.outSec.name)
        .putBoolean("outAuth", c.outAuth).putBoolean("trustAll", c.trustAll).apply()
}

object MailService {
    private fun props(p: String, host: String, port: Int, sec: Sec, trust: Boolean) = Properties().apply {
        put("mail.$p.host", host)
        put("mail.$p.port", port.toString())
        put("mail.$p.connectiontimeout", "15000")
        put("mail.$p.timeout", "30000")
        put("mail.$p.writetimeout", "30000")
        if (sec == Sec.SSL) put("mail.$p.ssl.enable", "true")
        if (sec == Sec.STARTTLS) {
            put("mail.$p.starttls.enable", "true")
            if (p == "smtp") put("mail.$p.starttls.required", "true")
        }
        if (sec != Sec.NONE && trust) put("mail.$p.ssl.trust", "*")
    }

    /** POP3 收信：取最新 limit 封 */
    fun fetchInbox(c: Config, limit: Int = 30): List<MailItem> {
        val session = Session.getInstance(props("pop3", c.inHost, c.inPort, c.inSec, c.trustAll))
        val store = session.getStore("pop3")
        store.connect(c.inHost, c.inPort, c.user, c.pass)
        try {
            val folder = store.getFolder("INBOX")
            folder.open(Folder.READ_ONLY)
            val n = folder.messageCount
            if (n == 0) return emptyList()
            val msgs = folder.getMessages(maxOf(1, n - limit + 1), n)
            return msgs.reversed().map {
                MailItem(
                    it.subject ?: "(無主旨)",
                    it.from?.firstOrNull()?.toString() ?: "",
                    it.sentDate?.toString() ?: "",
                    runCatching { textOf(it) }.getOrDefault("(無法讀取內容)")
                )
            }.also { folder.close(false) }
        } finally { store.close() }
    }

    private fun textOf(p: Part): String = when {
        p.isMimeType("text/plain") -> p.content as String
        p.isMimeType("text/html") -> (p.content as String).replace(Regex("<[^>]*>"), "")
        p.isMimeType("multipart/*") -> {
            val mp = p.content as Multipart
            val parts = (0 until mp.count).map { mp.getBodyPart(it) }
            val plain = parts.firstOrNull { it.isMimeType("text/plain") }
            if (plain != null) textOf(plain) else parts.joinToString("\n") { textOf(it) }
        }
        else -> ""
    }

    /** SMTP 寄信 */
    fun send(c: Config, to: String, subject: String, body: String) {
        val pr = props("smtp", c.outHost, c.outPort, c.outSec, c.trustAll)
        pr["mail.smtp.auth"] = c.outAuth.toString()
        val session = Session.getInstance(pr)
        val msg = MimeMessage(session).apply {
            setFrom(InternetAddress(c.user))
            setRecipients(Message.RecipientType.TO, InternetAddress.parse(to.replace(";", ",")))
            setSubject(subject, "UTF-8")
            setText(body, "UTF-8")
        }
        val t = session.getTransport("smtp")
        try {
            if (c.outAuth) t.connect(c.outHost, c.outPort, c.user, c.pass) else t.connect(c.outHost, c.outPort, null, null)
            t.sendMessage(msg, msg.allRecipients)
        } finally { t.close() }
    }
}
