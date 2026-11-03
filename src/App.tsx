/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Inbox,
  Send,
  Settings,
  LogOut,
  ChevronRight,
  ArrowLeft,
  Server,
  HelpCircle,
  Clock,
  User,
  Paperclip,
  Check,
  Trash2
} from 'lucide-react';

interface EmailItem {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  body: string;
  date: string;
  read: boolean;
  hasAttachment?: boolean;
}

const INITIAL_EMAILS: EmailItem[] = [
  {
    id: '1',
    sender: 'service@otogarment.com',
    subject: '【系統通知】歡迎使用 OTO MAIL 企業郵件服務',
    preview: '您的企業信箱已成功配置並開通，支援 POP3 與 SMTP 協定...',
    body: '親愛的用戶 您好：\n\n歡迎使用 OTO MAIL 企業信箱服務！\n\n您的帳號已於 mail.otogarment.com 伺服器建置完成。\n- 收件協定：POP3 (連接埠 110 或 SSL 995)\n- 發信協定：SMTP (連接埠 25 或 SSL 465 / TLS 587)\n\n如有任何收發問題，請聯繫公司資訊網管同仁。\n祝 工作順利！\n\nOTO Garment 資訊技術部 敬上',
    date: '今天 10:28',
    read: false,
    hasAttachment: false
  },
  {
    id: '2',
    sender: 'order@otogarment.com',
    subject: '2026年秋季成衣樣品單詢問 - PO#88921',
    preview: '附檔為最新打樣確認規格書與面料明細，請查收並回覆...',
    body: '主管您好：\n\n附件為海外客戶針對 2026 年秋季訂單（PO#88921）最新修訂的尺寸規格與樣衣需求表。\n請確認以下項目：\n1. 胚布樣布是否已到位？\n2. 預計下週二前完成樣衣打版。\n\n請撥冗檢閱，謝謝！',
    date: '昨天 17:45',
    read: false,
    hasAttachment: true
  },
  {
    id: '3',
    sender: 'hr@otogarment.com',
    subject: '本週五例行部門月會通知與議程規劃',
    preview: '本週五下午 14:00 將於第三會議室召開月度檢討會議...',
    body: '各位同仁好：\n\n提醒本週五下午 14:00 於總部 A 棟第三會議室舉行本月業務例行會。\n如需遠端連線，請提早測試視訊軟體。\n\n感謝大家的配合！',
    date: '11月01日',
    read: true,
    hasAttachment: false
  }
];

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authProgress, setAuthProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [signedInUser, setSignedInUser] = useState<string | null>(null);

  // Mail App States
  const [emails, setEmails] = useState<EmailItem[]>(INITIAL_EMAILS);
  const [selectedEmail, setSelectedEmail] = useState<EmailItem | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [mailToDelete, setMailToDelete] = useState<EmailItem | null>(null);

  const confirmDeleteMail = () => {
    if (!mailToDelete) return;
    const targetId = mailToDelete.id;
    const targetSubject = mailToDelete.subject;
    setEmails((prev) => prev.filter((item) => item.id !== targetId));
    if (selectedEmail?.id === targetId) {
      setSelectedEmail(null);
    }
    setMailToDelete(null);
    setRefreshMessage(`已自本地列表中移除郵件：「${targetSubject.slice(0, 18)}...」（未更動伺服器）`);
    setTimeout(() => setRefreshMessage(null), 4000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim()) {
      setErrorMessage('請輸入您的企業信箱帳號 (例如: user@otogarment.com)');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage('請輸入正確的 Email 格式。');
      return;
    }
    if (!password) {
      setErrorMessage('請輸入信箱密碼。');
      return;
    }

    setIsLoading(true);
    setAuthProgress(15);

    setTimeout(() => setAuthProgress(55), 200);
    setTimeout(() => setAuthProgress(85), 450);
    setTimeout(() => {
      setAuthProgress(100);
      setTimeout(() => {
        setIsLoading(false);
        setSignedInUser(email.trim());
        setAuthProgress(0);
      }, 200);
    }, 750);
  };

  const handleSignOut = () => {
    setSignedInUser(null);
    setPassword('');
    setSelectedEmail(null);
    setErrorMessage(null);
  };

  // 模擬收信流程 (POP3 Fetch)
  const handleFetchMail = () => {
    setIsRefreshing(true);
    setRefreshMessage(null);

    setTimeout(() => {
      setIsRefreshing(false);
      const newMail: EmailItem = {
        id: Date.now().toString(),
        sender: 'dispatch@otogarment.com',
        subject: `【最新抵達】物流出貨派送單通知 (#TRK-${Math.floor(1000 + Math.random() * 9000)})`,
        preview: '您的最新一批訂單貨物已經完成裝櫃並交付物流派送...',
        body: `您好：\n\n系統於 ${new Date().toLocaleTimeString()} 透過 POP3 協定成功從 otogarment.com 伺服器收取本封最新郵件。\n貨櫃派送單號已生成，正在運送途中。\n\n此訊息為 POP3 即時收信測試範例。`,
        date: '剛剛',
        read: false,
        hasAttachment: false
      };
      setEmails((prev) => [newMail, ...prev]);
      setRefreshMessage('已透過 POP3 連線完成，成功收取 1 封新郵件！');
      setTimeout(() => setRefreshMessage(null), 4000);
    }, 1200);
  };

  const handleSendMail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeTo.trim()) return;
    setIsSending(true);

    setTimeout(() => {
      setIsSending(false);
      setShowComposeModal(false);
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      setRefreshMessage('郵件已透過 SMTP (otogarment.com:25) 成功發送！');
      setTimeout(() => setRefreshMessage(null), 4000);
    }, 900);
  };

  const openEmail = (mail: EmailItem) => {
    setSelectedEmail(mail);
    setEmails((prev) =>
      prev.map((item) => (item.id === mail.id ? { ...item, read: true } : item))
    );
  };

  return (
    <div className="min-h-screen bg-[#0c0d0d] flex flex-col justify-start relative text-slate-100 selection:bg-blue-500 selection:text-white">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Global Navigation Bar */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-md shadow-blue-500/20">
              <Mail className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-white">OTO MAIL</span>
              <span className="ml-2 text-[11px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                POP3 / SMTP
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <button
              onClick={() => setShowGuideModal(true)}
              className="px-3 py-1.5 rounded-lg border border-slate-700/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
              <span>收郵件教學指南</span>
            </button>

            {signedInUser && (
              <button
                onClick={handleSignOut}
                className="px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-300 transition-colors flex items-center gap-1.5 text-xs cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>登出 ({signedInUser.split('@')[0]})</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-center">
        {signedInUser ? (
          /* ================= Authenticated Inbox View ================= */
          <div className="bg-slate-900/70 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-[78vh] min-h-[550px]">
            {/* Sidebar / Folders */}
            <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-800/80 bg-slate-950/40 p-4 flex flex-col justify-between shrink-0">
              <div className="space-y-4">
                <button
                  onClick={() => setShowComposeModal(true)}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-medium text-sm shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>撰寫新郵件</span>
                </button>

                <div className="space-y-1">
                  <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-blue-600/15 text-blue-400 font-medium text-sm">
                    <span className="flex items-center gap-2.5">
                      <Inbox className="w-4 h-4" />
                      <span>收件匣 (INBOX)</span>
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300">
                      {emails.filter((e) => !e.read).length}
                    </span>
                  </button>
                  <div className="flex items-center justify-between px-3 py-2 text-slate-400 text-sm">
                    <span className="flex items-center gap-2.5">
                      <Send className="w-4 h-4" />
                      <span>已寄出信件</span>
                    </span>
                    <span className="text-xs text-slate-500">SMTP</span>
                  </div>
                </div>
              </div>

              {/* Server Info Badge */}
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 space-y-1.5">
                <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                  <Server className="w-3.5 h-3.5 text-emerald-400" />
                  <span>連線伺服器</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  POP3: <span className="text-slate-300">otogarment.com:110</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  SMTP: <span className="text-slate-300">otogarment.com:25</span>
                </div>
              </div>
            </div>

            {/* Email List & Reader Pane */}
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-900/30">
              {/* Inbox Action Header */}
              <div className="h-12 border-b border-slate-800 px-4 flex items-center justify-between bg-slate-900/50">
                <div className="flex items-center gap-2">
                  {selectedEmail && (
                    <button
                      onClick={() => setSelectedEmail(null)}
                      className="md:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 mr-1"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  )}
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {selectedEmail ? '閱讀郵件' : `收件匣 (${emails.length} 封郵件)`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleFetchMail}
                    disabled={isRefreshing}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-medium flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                    <span>{isRefreshing ? '正在收信 (POP3)...' : '立即收信'}</span>
                  </button>
                </div>
              </div>

              {/* Status Alert Notification */}
              {refreshMessage && (
                <div className="p-2.5 px-4 bg-emerald-500/10 border-b border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{refreshMessage}</span>
                </div>
              )}

              {/* List and Reader Content */}
              <div className="flex-1 flex overflow-hidden">
                {/* List View */}
                <div
                  className={`w-full ${
                    selectedEmail ? 'hidden md:block md:w-5/12 border-r border-slate-800' : 'w-full'
                  } overflow-y-auto divide-y divide-slate-800/60`}
                >
                  {emails.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-500">
                      <Inbox className="w-10 h-10 mb-2 opacity-40" />
                      <p className="text-sm">收件匣目前沒有郵件</p>
                      <button
                        onClick={handleFetchMail}
                        className="mt-3 text-xs text-blue-400 hover:underline"
                      >
                        點此連線 POP3 伺服器檢查新信件
                      </button>
                    </div>
                  ) : (
                    emails.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => openEmail(item)}
                        className={`p-3.5 cursor-pointer transition-colors ${
                          selectedEmail?.id === item.id
                            ? 'bg-blue-600/10 border-l-2 border-blue-500'
                            : 'hover:bg-slate-800/40'
                        } ${!item.read ? 'bg-slate-800/20 font-medium' : ''}`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`text-xs truncate max-w-[170px] ${
                              !item.read ? 'text-white font-semibold' : 'text-slate-300'
                            }`}
                          >
                            {item.sender}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-[11px] text-slate-500">{item.date}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setMailToDelete(item);
                              }}
                              className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/15 transition-colors"
                              title="刪除此郵件"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div
                          className={`text-sm truncate mb-1 ${
                            !item.read ? 'text-blue-300' : 'text-slate-200'
                          }`}
                        >
                          {item.subject}
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span className="truncate max-w-[220px] text-[11px] text-slate-500">
                            {item.preview}
                          </span>
                          {item.hasAttachment && (
                            <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Detail View */}
                <div
                  className={`flex-1 ${
                    !selectedEmail ? 'hidden md:flex items-center justify-center' : 'flex flex-col'
                  } overflow-y-auto bg-slate-950/20 p-6`}
                >
                  {selectedEmail ? (
                    <div className="space-y-4 max-w-2xl">
                      <div className="border-b border-slate-800/80 pb-4 space-y-2">
                        <h2 className="text-lg font-bold text-white leading-tight">
                          {selectedEmail.subject}
                        </h2>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center font-bold text-[10px]">
                              {selectedEmail.sender[0]?.toUpperCase()}
                            </span>
                            <span>寄件者：<strong className="text-slate-200">{selectedEmail.sender}</strong></span>
                          </div>
                          <span>時間：{selectedEmail.date}</span>
                        </div>
                      </div>

                      <div className="whitespace-pre-line text-sm text-slate-300 leading-relaxed font-sans pt-2">
                        {selectedEmail.body}
                      </div>

                      <div className="pt-6 border-t border-slate-800 flex items-center justify-between gap-2">
                        <button
                          onClick={() => {
                            setComposeTo(selectedEmail.sender);
                            setComposeSubject(`Re: ${selectedEmail.subject}`);
                            setShowComposeModal(true);
                          }}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-xl font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>回覆郵件</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setMailToDelete(selectedEmail)}
                          className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs rounded-xl font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                          <span>刪除郵件</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-slate-500 space-y-2">
                      <Mail className="w-10 h-10 mx-auto opacity-30" />
                      <p className="text-sm">從左側點選郵件以閱讀詳細內容</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ================= Unauthenticated Login Form ================= */
          <div className="w-full max-w-md mx-auto relative z-10 my-auto">
            {/* Brand / Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-lg shadow-blue-500/25 mb-4 ring-1 ring-white/20">
                <Mail className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                OTO MAIL
              </h1>
              <p className="mt-2 text-sm text-slate-400">
                企業專用郵件收發系統 (POP3 / SMTP)
              </p>
            </div>

            {/* Login Card */}
            <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/50 relative overflow-hidden">
              {/* Subtle Linear Progress Bar */}
              <div
                className={`absolute top-0 left-0 right-0 h-1 bg-slate-800/40 overflow-hidden transition-opacity duration-200 pointer-events-none ${
                  isLoading ? 'opacity-100' : 'opacity-0'
                }`}
                role="progressbar"
                aria-valuenow={authProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Authentication progress"
              >
                <div
                  className="h-full bg-gradient-to-r from-blue-500 via-indigo-400 to-sky-400 shadow-[0_0_12px_rgba(99,102,241,0.8)] transition-all duration-300 ease-out"
                  style={{ width: `${authProgress}%` }}
                />
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {errorMessage && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
                    <span className="leading-snug">{errorMessage}</span>
                  </div>
                )}

                {/* Email Input */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="email-address"
                    className="block text-xs font-medium text-slate-300 uppercase tracking-wider"
                  >
                    企業電子郵件 (Email)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <Mail className="w-5 h-5" />
                    </div>
                    <input
                      id="email-address"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder="user@otogarment.com"
                      className="w-full pl-11 pr-4 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-150"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="block text-xs font-medium text-slate-300 uppercase tracking-wider"
                    >
                      信箱密碼 (Password)
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowGuideModal(true)}
                      className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      如何設定與收信？
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <Lock className="w-5 h-5" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder="••••••••••••"
                      className="w-full pl-11 pr-11 py-2.5 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-150"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition-colors focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Quick Hint */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-300 select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-700 bg-slate-950/80 text-blue-600 focus:ring-blue-500/30"
                    />
                    <span>記住此裝置</span>
                  </label>
                  <span className="text-[11px] text-slate-500">預設伺服器: otogarment.com</span>
                </div>

                {/* Styled Sign In Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-[#d9e5e9] border border-[#742222] hover:bg-[#c8d9df] text-slate-900 font-semibold text-sm rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#742222]/40 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 flex items-center justify-center gap-2 group cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-slate-900" />
                      <span>正在驗證並連線伺服器...</span>
                    </>
                  ) : (
                    <>
                      <span>登入並收取郵件</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Quick Demo Fill Button */}
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setEmail('test@otogarment.com');
                  setPassword('demo1234');
                }}
                className="text-xs text-slate-400 hover:text-blue-400 underline underline-offset-4 cursor-pointer"
              >
                點此快速填入測試帳號 (test@otogarment.com) 體驗收信
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ================= How to Receive Mail Guide Modal ================= */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <HelpCircle className="w-5 h-5 text-blue-400" />
                <span>如何收郵件？完整流程與設定說明</span>
              </div>
              <button
                onClick={() => setShowGuideModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-300">
              {/* Method 1: On this Web Portal */}
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-2">
                <div className="font-semibold text-blue-300 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>方式一：直接在此網頁版收信</span>
                </div>
                <ol className="list-decimal list-inside text-xs text-slate-400 space-y-1 leading-relaxed">
                  <li>在首頁輸入您的信箱帳號與密碼（或點擊「快速填入測試帳號」）。</li>
                  <li>點擊「<strong>登入並收取郵件</strong>」按鈕。</li>
                  <li>登入後直接進入收件匣，點擊右上角「<strong>立即收信</strong>」即可向 POP3 伺服器同步最新郵件。</li>
                  <li>點擊左側任一封信即可於右側閱讀詳細內容。</li>
                </ol>
              </div>

              {/* Method 2: On Android App (WorkMail) */}
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-2">
                <div className="font-semibold text-indigo-300 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>方式二：在 Android 手機 App (WorkMail) 收信</span>
                </div>
                <ol className="list-decimal list-inside text-xs text-slate-400 space-y-1.5 leading-relaxed">
                  <li>安裝由前述步驟打包的 <code className="text-slate-200">app-debug.apk</code>。</li>
                  <li>開啟 App，點擊右上角「<strong>設定</strong>」。</li>
                  <li>
                    填入您的伺服器參數：
                    <ul className="list-disc list-inside pl-4 mt-1 space-y-0.5 text-[11px] text-slate-300">
                      <li>帳號：<span className="text-amber-300">完整公司 Email</span>（如 xxx@otogarment.com）</li>
                      <li>密碼：您的信箱登入密碼</li>
                      <li>POP3 主機：<span className="text-amber-300">otogarment.com</span></li>
                      <li>POP3 連接埠：<span className="text-amber-300">110</span>（無加密）或 <span className="text-amber-300">995</span>（SSL 加密）</li>
                    </ul>
                  </li>
                  <li>點選「<strong>儲存設定並立即收信</strong>」。</li>
                  <li>在收件匣點擊右上角「<strong>重新整理</strong>」即可將最新郵件拉取至手機。</li>
                </ol>
              </div>

              {/* POP3 Protocol Notice */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200/90 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  <strong>重要注意事項</strong>：POP3 協定只同步伺服器上的「INBOX 收件匣」。若其他用戶在 Webmail 或 Outlook 刪除了伺服器上的信件，POP3 抓取的清單也會相應變更。
                </span>
              </div>
            </div>

            <button
              onClick={() => setShowGuideModal(false)}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              我知道了，返回
            </button>
          </div>
        </div>
      )}

      {/* ================= Compose Email Modal ================= */}
      {showComposeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Send className="w-4 h-4 text-blue-400" />
                <span>撰寫新郵件 (透過 SMTP: otogarment.com)</span>
              </h3>
              <button
                onClick={() => setShowComposeModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSendMail} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">收件者</label>
                <input
                  type="email"
                  required
                  placeholder="recipient@example.com"
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">主旨</label>
                <input
                  type="text"
                  required
                  placeholder="請輸入郵件主旨"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">內文</label>
                <textarea
                  rows={6}
                  placeholder="請輸入郵件內容..."
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowComposeModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs hover:bg-slate-800"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={isSending}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isSending ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>正在寄出...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>發送郵件</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= Delete Confirmation Dialog Modal ================= */}
      {mailToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">確認刪除此郵件？</h3>
                <p className="text-xs text-slate-400">此動作將自當前郵件列表中移除本信件</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs text-slate-300">
              <div>
                <span className="text-slate-500">主旨：</span>
                <span className="font-medium text-slate-200">{mailToDelete.subject}</span>
              </div>
              <div>
                <span className="text-slate-500">寄件者：</span>
                <span className="text-slate-300">{mailToDelete.sender}</span>
              </div>
              <div className="pt-2 border-t border-slate-800/80 text-[11px] text-amber-300/90 flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  <strong>安全提示</strong>：此刪除操作僅自此列表（前端狀態）中移除，<strong>絕不會刪除伺服器上的信件</strong>。
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setMailToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={confirmDeleteMail}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-rose-600/25 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>確認刪除</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/60 py-3 text-center text-xs text-slate-500">
        <p>© 2026 OTO MAIL · 企業郵件專用網關 (POP3: 110/995, SMTP: 25/465/587)</p>
      </footer>
    </div>
  );
}
