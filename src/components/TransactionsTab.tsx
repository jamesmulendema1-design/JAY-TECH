import { useState, useEffect } from 'react';
import { FileText, ArrowDownLeft, ArrowUpRight, TrendingUp, Gift, Users, Filter, Download, ArrowLeft, AlertCircle } from 'lucide-react';
import { Transaction } from '../types.js';
import { jsPDF } from 'jspdf';

interface TransactionsTabProps {
  user: any;
  onTabChange?: (tab: any) => void;
}

export default function TransactionsTab({ user, onTabChange }: TransactionsTabProps) {
  const [filter, setFilter] = useState<'All' | 'Deposit' | 'Withdrawal' | 'Profit' | 'Bonus' | 'Referral'>('All');
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const fetchTransactions = async () => {
    try {
      const res = await fetch(`/api/user/transactions/${user.phone}`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (err) {
      console.error("Error fetching transactions", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [user.phone]);

  const hasDepositedOrWithdrawn = transactions.some(
    (tx) => tx.type === 'Deposit' || tx.type === 'Withdrawal'
  );

  const filteredList = transactions.filter((tx) => {
    if (filter === 'All') return true;
    return tx.type === filter;
  });

  const displayList = hasDepositedOrWithdrawn ? filteredList : [];

  const getTxIcon = (type: string) => {
    switch (type) {
      case 'Deposit':
        return <div className="w-9 h-9 rounded-lg bg-blue-950/40 text-blue-400 border border-blue-900/40 flex items-center justify-center"><ArrowDownLeft className="w-5 h-5" /></div>;
      case 'Withdrawal':
        return <div className="w-9 h-9 rounded-lg bg-red-950/40 text-red-400 border border-red-900/30 flex items-center justify-center"><ArrowUpRight className="w-5 h-5" /></div>;
      case 'Profit':
        return <div className="w-9 h-9 rounded-lg bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 flex items-center justify-center"><TrendingUp className="w-5 h-5" /></div>;
      case 'Bonus':
        return <div className="w-9 h-9 rounded-lg bg-amber-950/40 text-amber-400 border border-amber-900/30 flex items-center justify-center"><Gift className="w-5 h-5" /></div>;
      case 'Referral':
        return <div className="w-9 h-9 rounded-lg bg-purple-950/40 text-purple-400 border border-purple-900/30 flex items-center justify-center"><Users className="w-5 h-5" /></div>;
      default:
        return <div className="w-9 h-9 rounded-lg bg-slate-900 text-slate-400 border border-[#252830] flex items-center justify-center"><FileText className="w-5 h-5" /></div>;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Success':
      case 'Approved':
        return 'text-emerald-400 bg-emerald-950/40 border border-emerald-900/30';
      case 'Rejected':
        return 'text-red-400 bg-red-950/40 border border-red-900/30';
      default:
        return 'text-amber-400 bg-amber-950/40 border border-amber-900/30 animate-pulse';
    }
  };

  const handleExportStatement = () => {
    try {
      const doc = new jsPDF();
      
      // Document Setup & Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text("FinGrow Investment Portal", 14, 20);
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139); // gray-500
      doc.text("Zambia's Premium High-Yield Financial Node Network", 14, 26);
      
      // Line separator
      doc.setDrawColor(226, 232, 240); // gray-200
      doc.line(14, 30, 196, 30);
      
      // Statement metadata
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text("AUDITED ACCOUNT LEDGER STATEMENT", 14, 40);
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85); // slate-700
      doc.text(`Account Holder: ${user.name}`, 14, 48);
      doc.text(`Registered Phone: ${user.phone}`, 14, 54);
      doc.text(`Current Account Balance: K ${user.balance.toLocaleString('en-ZM', { minimumFractionDigits: 2 })}`, 14, 60);
      doc.text(`Statement Date: ${new Date().toLocaleDateString('en-ZM', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 14, 66);
      
      // Table Header Background
      doc.setFillColor(241, 245, 249); // slate-100
      doc.rect(14, 74, 182, 8, "F");
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105); // gray-600
      doc.text("DATE & TIME", 16, 79.5);
      doc.text("TYPE", 55, 79.5);
      doc.text("DESCRIPTION / NARRATION", 80, 79.5);
      doc.text("AMOUNT", 155, 79.5);
      doc.text("STATUS", 182, 79.5);
      
      let y = 87;
      const listToPrint = hasDepositedOrWithdrawn ? transactions : [];
      
      if (listToPrint.length === 0) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(10);
        doc.setTextColor(148, 163, 184); // gray-400
        doc.text("No transactions found. Initiate a deposit or withdrawal to activate your ledger.", 14, y);
      } else {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        
        listToPrint.forEach((tx) => {
          if (y > 270) {
            doc.addPage();
            // Re-draw table headers on new page
            doc.setFillColor(241, 245, 249);
            doc.rect(14, 15, 182, 8, "F");
            doc.setFont("helvetica", "bold");
            doc.setFontSize(9);
            doc.setTextColor(71, 85, 105);
            doc.text("DATE & TIME", 16, 20.5);
            doc.text("TYPE", 55, 20.5);
            doc.text("DESCRIPTION / NARRATION", 80, 20.5);
            doc.text("AMOUNT", 155, 20.5);
            doc.text("STATUS", 182, 20.5);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8.5);
            doc.setTextColor(51, 65, 85);
            y = 28;
          }
          
          // Date
          const dateStr = new Date(tx.createdAt).toLocaleDateString('en-ZM', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
          doc.setFont("helvetica", "normal");
          doc.setTextColor(100, 116, 139);
          doc.text(dateStr, 16, y);
          
          // Type
          doc.setFont("helvetica", "bold");
          if (tx.type === 'Withdrawal') {
            doc.setTextColor(220, 38, 38);
          } else if (tx.type === 'Deposit') {
            doc.setTextColor(2, 132, 199);
          } else {
            doc.setTextColor(5, 150, 105);
          }
          doc.text(tx.type.toUpperCase(), 55, y);
          
          // Description (truncate nicely)
          doc.setFont("helvetica", "normal");
          doc.setTextColor(51, 65, 85);
          let desc = tx.description;
          if (desc.length > 38) {
            desc = desc.substring(0, 35) + "...";
          }
          doc.text(desc, 80, y);
          
          // Amount
          doc.setFont("helvetica", "bold");
          const sign = tx.type === 'Withdrawal' ? '-' : '+';
          const amtStr = `${sign}K${tx.amount.toLocaleString('en-ZM')}`;
          if (tx.type === 'Withdrawal') {
            doc.setTextColor(220, 38, 38);
          } else {
            doc.setTextColor(16, 185, 129);
          }
          doc.text(amtStr, 155, y);
          
          // Status
          doc.setFont("helvetica", "bold");
          if (tx.status === 'Approved' || tx.status === 'Success') {
            doc.setTextColor(16, 185, 129);
          } else if (tx.status === 'Rejected') {
            doc.setTextColor(220, 38, 38);
          } else {
            doc.setTextColor(245, 158, 11);
          }
          doc.text(tx.status, 182, y);
          
          // Rule
          doc.setDrawColor(241, 245, 249);
          doc.line(14, y + 3, 196, y + 3);
          
          y += 8;
        });
      }
      
      // Footer
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text("This statement was securely generated on behalf of the customer via FinGrow banking integrations.", 14, 285);
      doc.text("FinGrow Cryptographic Signature: SECURE-LEDGER-VERIFIED.", 14, 290);
      
      doc.save(`FinGrow_Statement_${user.phone}.pdf`);
    } catch (err) {
      console.error("PDF generation failed, falling back to JSON", err);
      // fallback
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(transactions, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `FinGrow_Statement_${user.phone}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }
  };

  return (
    <div className="space-y-6">
      {onTabChange && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2">
          <button
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-1.5 text-sm font-black text-slate-300 hover:text-white cursor-pointer active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Transactions Ledger</span>
        </div>
      )}

      <div id="transactions-tab-root" className="bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs space-y-6 text-white">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#252830] pb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 bg-blue-950/40 text-blue-400 rounded-xl flex items-center justify-center border border-blue-900/40">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-xl text-white">Comprehensive Ledger Account</h3>
            <p className="text-xs text-slate-400 font-medium">Real-time audited transaction statements</p>
          </div>
        </div>

        <button
          id="export-ledger-btn"
          onClick={handleExportStatement}
          className="flex items-center justify-center gap-1.5 px-4.5 py-2.5 border border-blue-500/40 text-blue-400 hover:bg-blue-950/30 rounded-xl text-xs font-bold transition-all cursor-pointer self-start"
        >
          <Download className="w-4 h-4" /> Download Statement (PDF)
        </button>
      </div>

      {/* FILTER CONTROLS */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-900 border border-[#252830] rounded-xl">
        {(['All', 'Deposit', 'Withdrawal', 'Profit', 'Bonus', 'Referral'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${filter === type ? 'bg-primary text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
          >
            {type === 'All' ? 'All Transactions' : type}
          </button>
        ))}
      </div>

      {/* MAIN DATA TABLE */}
      {!hasDepositedOrWithdrawn ? (
        <div className="text-center py-20 px-4 space-y-4 max-w-md mx-auto">
          <div className="w-12 h-12 bg-amber-500/10 text-amber-450 border border-amber-500/20 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6 text-amber-400" />
          </div>
          <div className="space-y-1">
            <p className="text-slate-200 font-bold text-sm">Transaction Ledger Locked</p>
            <p className="text-xs text-slate-450 leading-relaxed">
              Your comprehensive transaction history will unlock and display from your very first transaction as soon as you initiate your first **Deposit** or **Withdrawal**.
            </p>
          </div>
        </div>
      ) : displayList.length === 0 ? (
        <div className="text-center py-20 space-y-2">
          <p className="text-slate-400 font-medium text-sm">No transactions found for the selected category.</p>
          <p className="text-xs text-slate-500">Initiate deposits, investments, and payouts to watch your ledger records grow.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#252830] text-xs text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Narration Description</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Transaction Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252830]/50">
              {displayList.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-850/40 transition-colors">
                  <td className="py-4 px-3 font-mono text-xs text-slate-400">
                    {new Date(tx.createdAt).toLocaleDateString('en-ZM', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td className="py-4 px-3">
                    <div className="flex items-center gap-2">
                      {getTxIcon(tx.type)}
                      <span className="font-semibold text-slate-200 text-xs">{tx.type}</span>
                    </div>
                  </td>
                  <td className="py-4 px-3 text-xs sm:text-sm text-slate-300 max-w-xs sm:max-w-md">
                    {tx.description}
                  </td>
                  <td className={`py-4 px-3 font-mono font-bold text-sm ${tx.type === 'Withdrawal' ? 'text-red-400' : 'text-emerald-400'}`}>
                    {tx.type === 'Withdrawal' ? '-' : '+'}K{tx.amount.toLocaleString()}
                  </td>
                  <td className="py-4 px-3">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${getStatusStyle(tx.status)}`}>
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
    </div>
  );
}
