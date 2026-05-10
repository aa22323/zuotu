import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import * as htmlToImage from 'html-to-image';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Download, 
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Home,
  User,
  Eye,
  ArrowUpCircle,
  Smartphone,
  CreditCard,
  Banknote,
  ChevronDown,
  ChevronUp,
  Settings2,
  Upload,
  Loader2,
  Sparkles,
  Building2,
  ArrowUpRight,
  History
} from 'lucide-react';

interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal';
  date: string;
  description: string;
  amount: string;
  balanceAfter: string;
}

export default function App() {
  // Account Info State
  const [branchName, setBranchName] = useState('しんじゅく支店');
  const [accountType, setAccountType] = useState('普通');
  const [accountNumber, setAccountNumber] = useState('006-8125040');
  const [mainBalance, setMainBalance] = useState('8,202,290');
  
  // Free Limits State
  const [transferFreeCount, setTransferFreeCount] = useState('7');
  const [atmDepositFreeCount, setAtmDepositFreeCount] = useState('3');
  const [atmWithdrawalFreeCount, setAtmWithdrawalFreeCount] = useState('5');
  const [currentTime, setCurrentTime] = useState('11:16');
  
  // Transactions State
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: '1', type: 'deposit', date: '2025/10/20 15:46:31', description: '振込 みずほ銀行', amount: '2,000,000', balanceAfter: '8,202,290' },
    { id: '2', type: 'withdrawal', date: '2025/10/20 15:32:27', description: '振込手数料', amount: '145', balanceAfter: '6,202,290' },
    { id: '3', type: 'withdrawal', date: '2025/10/20 15:32:27', description: '振込 みずほ銀行', amount: '200,000', balanceAfter: '6,202,435' },
    { id: '4', type: 'withdrawal', date: '2025/10/19 11:18:49', description: '振込手数料', amount: '145', balanceAfter: '6,402,435' },
  ]);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const appRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!appRef.current) return;
    const dataUrl = await htmlToImage.toPng(appRef.current, { quality: 1.0, pixelRatio: 3 });
    const link = document.createElement('a');
    link.download = `bank-app-screenshot.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleImageOCR = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (f) => {
        const base64Data = (f.target?.result as string).split(',')[1];
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: [
            {
              parts: [
                { inlineData: { data: base64Data, mimeType: file.type } },
                { text: "Extract the bank account details, status bar time, free transaction limits (transfer, ATM deposit, ATM withdrawal), and transaction history from this image. Return the data in JSON format matching this schema: { branchName: string, accountType: string, accountNumber: string, mainBalance: string, currentTime: string, transferFreeCount: string, atmDepositFreeCount: string, atmWithdrawalFreeCount: string, transactions: Array<{ type: 'deposit' | 'withdrawal', date: string, description: string, amount: string, balanceAfter: string }> }" }
              ]
            }
          ],
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                branchName: { type: Type.STRING },
                accountType: { type: Type.STRING },
                accountNumber: { type: Type.STRING },
                mainBalance: { type: Type.STRING },
                currentTime: { type: Type.STRING },
                transferFreeCount: { type: Type.STRING },
                atmDepositFreeCount: { type: Type.STRING },
                atmWithdrawalFreeCount: { type: Type.STRING },
                transactions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      type: { type: Type.STRING, enum: ['deposit', 'withdrawal'] },
                      date: { type: Type.STRING },
                      description: { type: Type.STRING },
                      amount: { type: Type.STRING },
                      balanceAfter: { type: Type.STRING }
                    }
                  }
                }
              }
            }
          }
        });

        const data = JSON.parse(response.text || '{}');
        if (data.branchName) setBranchName(data.branchName);
        if (data.accountType) setAccountType(data.accountType);
        if (data.accountNumber) setAccountNumber(data.accountNumber);
        if (data.mainBalance) setMainBalance(data.mainBalance);
        if (data.currentTime) setCurrentTime(data.currentTime);
        if (data.transferFreeCount) setTransferFreeCount(data.transferFreeCount);
        if (data.atmDepositFreeCount) setAtmDepositFreeCount(data.atmDepositFreeCount);
        if (data.atmWithdrawalFreeCount) setAtmWithdrawalFreeCount(data.atmWithdrawalFreeCount);
        if (data.transactions) {
          setTransactions(data.transactions.map((t: any, i: number) => ({ ...t, id: String(i) })));
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("OCR Error:", error);
      alert("识别失败，请重试或手动输入。");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-screen bg-zinc-100 text-zinc-900 font-sans overflow-hidden">
      {/* Sidebar Editor */}
      <motion.aside 
        initial={false}
        animate={{ width: sidebarOpen ? 360 : 0 }}
        className="relative bg-white border-r border-zinc-200 flex flex-col overflow-hidden shadow-xl z-20"
      >
        <div className="p-6 flex-1 overflow-y-auto min-w-[360px] space-y-8 custom-scrollbar">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-blue-600" />
              界面数据修改
            </h1>
          </div>

          {/* System Settings Section */}
          <section className="space-y-4">
            <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">系统设置</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-zinc-500">状态栏时间</label>
                <input value={currentTime} onChange={(e) => setCurrentTime(e.target.value)} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
            </div>
            
            <div className="pt-2 space-y-3">
              <label className="text-[10px] font-bold text-zinc-500">免费次数 (7, 3, 5 部分)</label>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] text-zinc-500">他行振込</label>
                  <input value={transferFreeCount} onChange={(e) => setTransferFreeCount(e.target.value)} className="w-full px-2 py-1 bg-zinc-50 border border-zinc-200 rounded text-xs text-center outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-zinc-500">ATM入金</label>
                  <input value={atmDepositFreeCount} onChange={(e) => setAtmDepositFreeCount(e.target.value)} className="w-full px-2 py-1 bg-zinc-50 border border-zinc-200 rounded text-xs text-center outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-zinc-500">ATM出金</label>
                  <input value={atmWithdrawalFreeCount} onChange={(e) => setAtmWithdrawalFreeCount(e.target.value)} className="w-full px-2 py-1 bg-zinc-50 border border-zinc-200 rounded text-xs text-center outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
              </div>
            </div>
          </section>

          {/* OCR Upload */}
          <section className="space-y-3">
            <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
              <Sparkles className="w-3 h-3 text-amber-500" />
              智能识别 (OCR)
            </h2>
            <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-zinc-200 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group">
              {isProcessing ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                  <span className="text-[10px] text-zinc-500 font-medium">正在识别图片内容...</span>
                </div>
              ) : (
                <>
                  <Upload className="w-6 h-6 text-zinc-400 group-hover:text-blue-500 mb-1" />
                  <p className="text-[10px] text-zinc-500 font-medium">上传原图自动填表</p>
                  <input type="file" className="hidden" onChange={handleImageOCR} accept="image/*" />
                </>
              )}
            </label>
          </section>

          {/* Account Section */}
          <section className="space-y-4">
            <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">账户信息</h2>
            <div className="grid gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-zinc-500">支店名称</label>
                <input value={branchName} onChange={(e) => setBranchName(e.target.value)} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-500">账户类型</label>
                  <input value={accountType} onChange={(e) => setAccountType(e.target.value)} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-500">账号</label>
                  <input value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-zinc-500">主余额 (円)</label>
                <input value={mainBalance} onChange={(e) => setMainBalance(e.target.value)} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm font-bold text-blue-900 focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
            </div>
          </section>

          {/* Transactions Section */}
          <section className="space-y-4">
            <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">明细列表</h2>
            <div className="space-y-4">
              {transactions.map((tr, idx) => (
                <div key={tr.id} className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 space-y-3 relative group">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-zinc-400">项目 {idx + 1}</span>
                    <select 
                      value={tr.type} 
                      onChange={(e) => setTransactions(transactions.map(t => t.id === tr.id ? { ...t, type: e.target.value as any } : t))}
                      className="text-[10px] bg-white border border-zinc-200 rounded px-1 outline-none"
                    >
                      <option value="deposit">入金</option>
                      <option value="withdrawal">出金</option>
                    </select>
                  </div>
                  <input value={tr.description} onChange={(e) => setTransactions(transactions.map(t => t.id === tr.id ? { ...t, description: e.target.value } : t))} className="w-full px-2 py-1 bg-white border border-zinc-200 rounded text-xs outline-none focus:ring-1 focus:ring-blue-500" placeholder="摘要" />
                  <div className="grid grid-cols-2 gap-2">
                    <input value={tr.amount} onChange={(e) => setTransactions(transactions.map(t => t.id === tr.id ? { ...t, amount: e.target.value } : t))} className="w-full px-2 py-1 bg-white border border-zinc-200 rounded text-xs font-bold outline-none focus:ring-1 focus:ring-blue-500" placeholder="金额" />
                    <input value={tr.balanceAfter} onChange={(e) => setTransactions(transactions.map(t => t.id === tr.id ? { ...t, balanceAfter: e.target.value } : t))} className="w-full px-2 py-1 bg-white border border-zinc-200 rounded text-xs outline-none focus:ring-1 focus:ring-blue-500" placeholder="余额" />
                  </div>
                  <input value={tr.date} onChange={(e) => setTransactions(transactions.map(t => t.id === tr.id ? { ...t, date: e.target.value } : t))} className="w-full px-2 py-1 bg-white border border-zinc-200 rounded text-[10px] text-zinc-500 outline-none focus:ring-1 focus:ring-blue-500" placeholder="日期时间" />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Toggle */}
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-white border border-zinc-200 rounded-full flex items-center justify-center hover:bg-zinc-50 transition-colors z-50 shadow-md"
        >
          {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </motion.aside>

      {/* Main Preview */}
      <main className="flex-1 relative flex flex-col items-center justify-start p-8 overflow-auto bg-zinc-200 custom-scrollbar">
        {/* Top Controls */}
        <div className="mb-6 flex gap-4">
          <button onClick={() => window.location.reload()} className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-zinc-50 rounded-xl text-sm font-medium border border-zinc-300 transition-all">
            <RotateCcw className="w-4 h-4" />
            重置
          </button>
          <button onClick={handleDownload} className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-900/20 transition-all">
            <Download className="w-4 h-4" />
            导出截图
          </button>
        </div>

        {/* Screenshot Preview */}
        <div 
          ref={appRef}
          className="w-[375px] h-[812px] bg-[#f2f4f7] shadow-2xl overflow-hidden relative flex flex-col scale-[0.85] origin-top shrink-0 border-[1px] border-zinc-200"
        >
          {/* Status Bar */}
          <div className="h-[44px] flex items-end justify-between px-[20px] pb-[8px] shrink-0">
            <div className="flex items-center gap-[4px]">
              <span className="text-[15px] font-bold tracking-tight leading-none">{currentTime}</span>
            </div>
            <div className="flex items-center gap-[6px] mb-[2px]">
              <div className="flex gap-[2px] items-end">
                <div className="w-[3px] h-[6px] bg-black rounded-[0.5px]" />
                <div className="w-[3px] h-[9px] bg-black rounded-[0.5px]" />
                <div className="w-[3px] h-[12px] bg-black rounded-[0.5px]" />
                <div className="w-[3px] h-[15px] bg-black rounded-[0.5px]" />
              </div>
              <div className="w-[25px] h-[12px] border border-black/25 rounded-[3px] relative flex items-center px-[1.5px]">
                <div className="h-[7.5px] bg-black rounded-[1px] w-[80%]" />
                <div className="absolute -right-[3.5px] top-[3.5px] w-[2px] h-[4px] bg-black/25 rounded-r-full" />
              </div>
            </div>
          </div>
                          {/* App Content */}
          <div className="flex-1 overflow-hidden flex flex-col min-h-0">
            {/* Main Card Container */}
            <div className="px-[12px] pt-[8px] pb-[12px] shrink-0">
              <div className="bg-white rounded-[4px] p-[16px] shadow-[0_1px_8px_rgba(0,0,0,0.05)] border border-zinc-50 relative">
                {/* Account Header */}
                <div className="flex items-center gap-[10px] text-[12px] text-[#333] mb-[8px] font-medium">
                  <span>{branchName}</span>
                  <span>{accountType}</span>
                  <span>{accountNumber}</span>
                </div>
                
                {/* Balance Section */}
                <div className="flex items-center justify-between mb-[16px]">
                  <div className="flex items-baseline gap-[2px]">
                    <span className="text-[34px] font-bold text-[#142d5e] tracking-tight leading-none">{mainBalance}</span>
                    <span className="text-[14px] font-bold text-[#142d5e]">円</span>
                  </div>
                  <div className="w-[32px] h-[32px] rounded-full bg-[#f5f7fa] flex items-center justify-center">
                    <Eye className="w-[16px] h-[16px] text-[#cbd5e0]" />
                  </div>
                </div>

                {/* Action Icons Grid */}
                <div className="grid grid-cols-4 gap-[4px] mb-[12px]">
                  <div className="flex flex-col items-center gap-[4px]">
                    <div className="w-[52px] h-[52px] rounded-[4px] border border-[#edf2f7] flex items-center justify-center bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                      <div className="relative">
                        <Building2 className="w-[24px] h-[24px] text-[#142d5e] stroke-[1.2]" />
                        <ArrowUpRight className="absolute -top-[2px] -right-[2px] w-[10px] h-[10px] text-[#142d5e] stroke-[3]" />
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-[#142d5e] tracking-tight">振り込み</span>
                  </div>
                  <div className="flex flex-col items-center gap-[4px]">
                    <div className="w-[52px] h-[52px] rounded-[4px] border border-[#edf2f7] flex items-center justify-center bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                      <div className="relative flex flex-col items-center">
                        <Smartphone className="w-[24px] h-[24px] text-[#142d5e] stroke-[1.2]" />
                        <span className="absolute top-[6px] text-[6px] font-bold text-[#142d5e]">ATM</span>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-[#142d5e] text-center leading-[1.1] tracking-tight">カードレス<br/>ATM</span>
                  </div>
                  <div className="flex flex-col items-center gap-[4px]">
                    <div className="w-[52px] h-[52px] rounded-[4px] border border-[#edf2f7] flex items-center justify-center bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                      <div className="relative flex flex-col items-center">
                        <CreditCard className="w-[24px] h-[24px] text-[#142d5e] stroke-[1.2]" />
                        <span className="absolute top-[10px] text-[5px] font-bold text-[#142d5e]">VISA</span>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-[#142d5e] tracking-tight">Visaデビット</span>
                  </div>
                  <div className="flex flex-col items-center gap-[4px]">
                    <div className="w-[52px] h-[52px] rounded-[4px] border border-[#edf2f7] flex items-center justify-center bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                      <div className="flex flex-col gap-[2px]">
                        <div className="w-[24px] h-[10px] border-[1.5px] border-[#142d5e] rounded-[1px]" />
                        <div className="w-[24px] h-[10px] border-[1.5px] border-[#142d5e] rounded-[1px]" />
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-[#142d5e] tracking-tight">借り入れ</span>
                  </div>
                </div>

                {/* Limits Info Section */}
                <div className="pt-[12px] border-t border-[#f1f5f9] grid grid-cols-3 gap-0">
                  <div className="text-center">
                    <p className="text-[9px] text-[#a0aec0] mb-[2px]">他行振込無料残</p>
                    <p className="text-[11px] font-bold text-[#333]">月 <span className="text-[15px]">{transferFreeCount}</span> 回</p>
                  </div>
                  <div className="text-center border-x border-[#f1f5f9]">
                    <p className="text-[9px] text-[#a0aec0] mb-[2px]">ATM入金無料残</p>
                    <p className="text-[11px] font-bold text-[#333]">月 <span className="text-[15px]">{atmDepositFreeCount}</span> 回</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[9px] text-[#a0aec0] mb-[2px]">ATM出金無料残</p>
                    <p className="text-[11px] font-bold text-[#333]">月 <span className="text-[15px]">{atmWithdrawalFreeCount}</span> 回</p>
                  </div>
                </div>

                {/* Sub-links */}
                <div className="mt-[8px] flex justify-between px-[4px]">
                  <div className="flex items-center gap-[2px] text-[9px] font-bold text-[#3182ce]">
                    <span>給与受取で3回</span>
                    <ChevronRight className="w-[8px] h-[8px]" />
                  </div>
                  <div className="flex items-center gap-[2px] text-[9px] font-bold text-[#3182ce]">
                    <span>3万円以上なら何度でも0円</span>
                    <ChevronRight className="w-[8px] h-[8px]" />
                  </div>
                </div>
                
                {/* Expand Arrow */}
                <div className="mt-[6px] flex justify-center">
                  <ChevronUp className="w-[16px] h-[16px] text-[#333]" />
                </div>
              </div>
            </div>

            {/* Tabs Navigation */}
            <div className="bg-[#f2f4f7] border-b border-[#edf2f7] flex items-center px-[12px] shrink-0">
              <div className="flex-1 py-[12px] text-center border-b-[2.5px] border-[#3182ce] bg-white">
                <span className="text-[12px] font-bold text-[#3182ce]">普通預金明細</span>
              </div>
              <div className="flex-1 py-[12px] text-center">
                <span className="text-[12px] font-bold text-[#a0aec0]">Visaデビット明細</span>
              </div>
              <div className="flex-1 py-[12px] text-center">
                <span className="text-[12px] font-bold text-[#a0aec0]">各種残高</span>
              </div>
            </div>

            {/* Transaction List */}
            <div className="flex-1 bg-white overflow-y-auto min-h-0 custom-scrollbar pb-[20px]">
              {transactions.map((tr) => (
                <div key={tr.id} className="px-[16px] py-[18px] border-b border-[#f7fafc]">
                  <div className="flex items-start justify-between mb-[4px]">
                    <div className="flex items-center gap-[6px]">
                      <span className={`text-[11px] px-[7px] py-[1.5px] rounded-[10px] font-bold ${
                        tr.type === 'deposit' ? 'bg-[#ebf8ff] text-[#3182ce]' : 'bg-[#fff5f5] text-[#e53e3e]'
                      }`}>
                        {tr.type === 'deposit' ? '入金' : '出金'}
                      </span>
                      <span className="text-[13px] text-[#a0aec0] font-medium">{tr.date}</span>
                    </div>
                    <div className="text-right">
                      <p className={`text-[22px] font-bold leading-none tracking-tight ${
                        tr.type === 'deposit' ? 'text-[#3182ce]' : 'text-[#e53e3e]'
                      }`}>
                        {tr.amount}
                        <span className="text-[11px] ml-[1px] font-bold">円</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start justify-between">
                    <p className="text-[14px] font-bold text-[#2d3748] leading-tight">{tr.description}</p>
                    <p className="text-[11px] text-[#a0aec0] font-medium mt-[3px]">残高: {tr.balanceAfter}円</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Navigation Bar */}
            <div className="h-[60px] bg-white border-t border-[#f1f4f9] flex items-center justify-around px-[12px] shrink-0">
              <div className="flex flex-col items-center gap-[3px]">
                <Home className="w-[22px] h-[22px] text-[#142d5e] stroke-[2.5]" />
                <span className="text-[10px] font-bold text-[#142d5e]">ホーム</span>
              </div>
              <div className="flex flex-col items-center gap-[3px]">
                <div className="w-[22px] h-[22px] flex flex-wrap gap-[2px] p-[1px]">
                  <div className="w-[9px] h-[9px] bg-[#cbd5e0] rounded-[1px]" />
                  <div className="w-[9px] h-[9px] bg-[#cbd5e0] rounded-[1px]" />
                  <div className="w-[9px] h-[9px] bg-[#cbd5e0] rounded-[1px]" />
                  <div className="w-[9px] h-[9px] bg-[#cbd5e0] rounded-[1px]" />
                </div>
                <span className="text-[10px] font-bold text-[#a0aec0]">取引</span>
              </div>
              <div className="flex flex-col items-center gap-[3px]">
                <User className="w-[22px] h-[22px] text-[#cbd5e0] stroke-[2.5]" />
                <span className="text-[10px] font-bold text-[#a0aec0]">アカウント</span>
              </div>
            </div>

            {/* Home Indicator */}
            <div className="h-[24px] bg-white flex justify-center items-end pb-[8px] shrink-0">
              <div className="w-[134px] h-[5px] bg-black rounded-full" />
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e0;
        }
        @font-face {
          font-family: 'SF Pro Display';
          src: local('SF Pro Display'), local('Helvetica Neue'), local('Arial');
        }
        body {
          font-family: 'SF Pro Display', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }
      `}</style>
    </div>
  );
}
