import { useState, useMemo } from "react";
import { useSales, useExpenses, useFeedStockSummary, useFeedPurchases, useEggProduction, useIncomes } from "@/hooks/use-farm-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Printer, FileSpreadsheet, TrendingUp, TrendingDown, DollarSign, Package, Egg, BarChart3, CalendarRange } from "lucide-react";
import { format, isWithinInterval, parseISO, startOfMonth, endOfMonth } from "date-fns";
import * as XLSX from "xlsx";

function printReport(title: string) {
  const printArea = document.getElementById("print-area");
  if (!printArea) return;
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) return;
  win.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; font-size: 12pt; color: #111; padding: 20mm; }
          h1 { font-size: 18pt; margin-bottom: 4px; }
          p.meta { font-size: 10pt; color: #555; margin-bottom: 16px; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; }
          th { background: #f1f5f9; text-align: left; padding: 8px; font-size: 10pt; border: 1px solid #e2e8f0; }
          td { padding: 8px; border: 1px solid #e2e8f0; font-size: 10pt; }
          .summary { display: flex; gap: 24px; margin-bottom: 16px; flex-wrap: wrap; }
          .summary-card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 20px; min-width: 120px; }
          .summary-card p:first-child { font-size: 9pt; color: #64748b; margin: 0; text-transform: uppercase; letter-spacing: 0.5px; }
          .summary-card p:last-child { font-size: 16pt; font-weight: 700; margin: 4px 0 0; }
          .total-row td { font-weight: 700; background: #f8fafc; }
          @page { size: A4; margin: 20mm; }
        </style>
      </head>
      <body>${printArea.innerHTML}</body>
    </html>
  `);
  win.document.close();
  win.focus();
  win.print();
  win.close();
}

function exportToExcel(rows: any[], columns: string[], totalsRow: any[], fileName: string) {
  const worksheet = XLSX.utils.json_to_sheet(rows.map(r => {
    const obj: any = {};
    columns.forEach((c, i) => obj[c] = r[i]);
    return obj;
  }));
  XLSX.utils.sheet_add_aoa(worksheet, [totalsRow], { origin: -1 });
  const maxWidths = columns.map((c, i) => Math.max(c.length, ...rows.map(r => String(r[i] ?? "").length)) + 2);
  worksheet["!cols"] = maxWidths.map(w => ({ w }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
  XLSX.writeFile(workbook, `${fileName}_${format(new Date(), "yyyy_MM_dd")}.xlsx`);
}

export default function ReportsPage() {
  const today = new Date();
  const [dateFrom, setDateFrom] = useState(format(startOfMonth(today), "yyyy-MM-dd"));
  const [dateTo, setDateTo] = useState(format(endOfMonth(today), "yyyy-MM-dd"));
  const [activeTab, setActiveTab] = useState("sales");

  const { data: sales } = useSales();
  const { data: expenses } = useExpenses();
  const { data: stockSummary } = useFeedStockSummary();
  const { data: feedPurchases } = useFeedPurchases();
  const { data: eggProduction } = useEggProduction();
  const { data: incomes } = useIncomes();

  const inRange = (dateStr: string) => {
    try {
      return isWithinInterval(parseISO(dateStr), {
        start: parseISO(dateFrom),
        end: parseISO(dateTo),
      });
    } catch { return false; }
  };

  // --- Filtered data ---
  const filteredSales = useMemo(() => (sales || []).filter(s => inRange(s.date)), [sales, dateFrom, dateTo]);
  const filteredExpenses = useMemo(() => (expenses || []).filter(e => inRange(e.date)), [expenses, dateFrom, dateTo]);
  const filteredFeedPurchases = useMemo(() => (feedPurchases || []).filter(f => inRange(f.date)), [feedPurchases, dateFrom, dateTo]);
  const filteredEggs = useMemo(() => (eggProduction || []).filter(e => inRange(e.date)), [eggProduction, dateFrom, dateTo]);
  const filteredIncomes = useMemo(() => (incomes || []).filter(i => inRange(i.date)), [incomes, dateFrom, dateTo]);

  // --- Sales summary ---
  const totalSales = filteredSales.reduce((sum, s) => sum + parseFloat(s.totalAmount), 0);
  const totalEggsSold = filteredSales.reduce((sum, s) => sum + s.quantity, 0);
  const avgSalePrice = filteredSales.length > 0
    ? filteredSales.reduce((sum, s) => sum + parseFloat(s.pricePerUnit), 0) / filteredSales.length
    : 0;

  // --- Expense summary (manual expenses + feed purchases) ---
  const totalManualExpenses = filteredExpenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
  const totalFeedCost = filteredFeedPurchases.reduce((sum, f) => sum + parseFloat(String(f.totalCost)), 0);
  const totalExpenses = totalManualExpenses + totalFeedCost;

  const expenseByCategory = filteredExpenses.reduce((acc: Record<string, number>, e) => {
    acc[e.category] = (acc[e.category] || 0) + parseFloat(e.amount);
    return acc;
  }, {} as Record<string, number>);
  if (totalFeedCost > 0) {
    expenseByCategory["feed_purchase"] = (expenseByCategory["feed_purchase"] || 0) + totalFeedCost;
  }

  // --- Unified expense rows (manual + feed) sorted by date desc ---
  const allExpenseRows: Array<{ id: string; date: string; category: string; notes: string; amount: number }> = [
    ...filteredExpenses.map(e => ({ id: `exp-${e.id}`, date: e.date, category: e.category, notes: e.notes || "—", amount: parseFloat(e.amount) })),
    ...filteredFeedPurchases.map(f => ({ id: `feed-${f.id}`, date: f.date, category: "feed_purchase", notes: `${f.feedName || "Feed"}${f.supplier ? ` · ${f.supplier}` : ""} (${Number(f.quantity).toLocaleString()} kg)`, amount: parseFloat(String(f.totalCost)) })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  // --- Stock summary ---
  const totalStockValue = (stockSummary || []).reduce((sum: number, s: any) =>
    sum + (s.stockBalance * parseFloat(s.costPerUnit || "0")), 0);
  const lowStockCount = (stockSummary || []).filter((s: any) => s.isLowStock).length;
  const criticalCount = (stockSummary || []).filter((s: any) => s.isCriticalStock).length;

  // --- Net profit ---
  const totalIncome = filteredIncomes.reduce((sum, i) => sum + parseFloat(i.amount), 0) + totalSales;
  const netProfit = totalIncome - totalExpenses;

  const dateLabel = `${format(parseISO(dateFrom), "MMM d, yyyy")} – ${format(parseISO(dateTo), "MMM d, yyyy")}`;
  const activeReportTitle =
    activeTab === "sales" ? "Sales Report" :
    activeTab === "expenses" ? "Expense Report" :
    "Stock Report";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-3xl font-display font-bold">Reports</h1>
          <p className="text-muted-foreground">Select a date range and generate detailed reports.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => printReport(activeReportTitle)} data-testid="button-print">
            <Printer className="w-4 h-4 mr-2" /> Print
          </Button>
          <Button
            variant="outline"
            data-testid="button-export-excel"
            onClick={() => {
              if (activeTab === "sales") {
                const rows = filteredSales.map(s => [format(parseISO(s.date), "MMM d, yyyy"), s.type || "eggs", s.buyer || "-", s.quantity, `FRW ${parseFloat(s.pricePerUnit).toFixed(2)}`, `FRW ${parseFloat(s.totalAmount).toFixed(2)}`]);
                exportToExcel(rows, ["Date", "Type", "Buyer", "Quantity", "Unit Price", "Total"], ["", "", "", "", "TOTAL:", `FRW ${totalSales.toFixed(2)}`], "Sales_Report");
              } else if (activeTab === "expenses") {
                const rows = allExpenseRows.map(e => [format(parseISO(e.date), "MMM d, yyyy"), e.category.replace(/_/g, " "), e.notes, `FRW ${e.amount.toFixed(2)}`]);
                exportToExcel(rows, ["Date", "Category", "Notes", "Amount"], ["", "", "TOTAL:", `FRW ${totalExpenses.toFixed(2)}`], "Expense_Report");
              } else {
                const rows = (stockSummary || []).map((s: any) => [s.name, s.category, s.stockBalance, s.unit, s.minimumStockLevel, s.reorderPoint, `FRW ${parseFloat(s.costPerUnit).toFixed(2)}`, s.isCriticalStock ? "Critical" : s.isLowStock ? "Low" : "OK"]);
                exportToExcel(rows, ["Feed Type", "Category", "Balance", "Unit", "Min Level", "Reorder At", "Unit Cost", "Status"], [], "Stock_Report");
              }
            }}
          >
            <FileSpreadsheet className="w-4 h-4 mr-2" /> Export Excel
          </Button>
        </div>
      </div>

      {/* Date Range Picker */}
      <Card className="shadow-sm">
        <CardContent className="pt-5 pb-4">
          <div className="flex flex-wrap items-end gap-4">
            <CalendarRange className="w-5 h-5 text-muted-foreground mt-5 hidden sm:block" />
            <div className="space-y-1">
              <Label htmlFor="date-from" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">From</Label>
              <Input id="date-from" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-44" data-testid="input-date-from" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="date-to" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">To</Label>
              <Input id="date-to" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-44" data-testid="input-date-to" />
            </div>
            <div className="flex gap-2 pb-0.5">
              <Button size="sm" variant="outline" onClick={() => { setDateFrom(format(startOfMonth(today), "yyyy-MM-dd")); setDateTo(format(endOfMonth(today), "yyyy-MM-dd")); }}>This Month</Button>
              <Button size="sm" variant="outline" onClick={() => { const y = today.getFullYear(); setDateFrom(`${y}-01-01`); setDateTo(`${y}-12-31`); }}>This Year</Button>
              <Button size="sm" variant="outline" onClick={() => { setDateFrom("2020-01-01"); setDateTo(format(today, "yyyy-MM-dd")); }}>All Time</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Total Sales</p>
            <p className="text-2xl font-bold mt-1 text-green-600">FRW {totalSales.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{filteredSales.length} transactions</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider flex items-center gap-1"><TrendingDown className="w-3 h-3" /> Total Expenses</p>
            <p className="text-2xl font-bold mt-1 text-red-600">FRW {totalExpenses.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{allExpenseRows.length} records (incl. feed)</p>
          </CardContent>
        </Card>
        <Card className={`border-l-4 ${netProfit >= 0 ? "border-l-blue-500" : "border-l-orange-500"}`}>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider flex items-center gap-1"><DollarSign className="w-3 h-3" /> Net Profit</p>
            <p className={`text-2xl font-bold mt-1 ${netProfit >= 0 ? "text-blue-600" : "text-orange-600"}`}>
              {netProfit < 0 ? "-" : ""}FRW {Math.abs(netProfit).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{netProfit >= 0 ? "Profitable period" : "Loss period"}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider flex items-center gap-1"><Package className="w-3 h-3" /> Stock Value</p>
            <p className="text-2xl font-bold mt-1 text-amber-600">FRW {totalStockValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{lowStockCount} low, {criticalCount} critical</p>
          </CardContent>
        </Card>
      </div>

      {/* Report Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 max-w-md mb-6">
          <TabsTrigger value="sales" data-testid="tab-sales">Sales</TabsTrigger>
          <TabsTrigger value="expenses" data-testid="tab-expenses">Expenses</TabsTrigger>
          <TabsTrigger value="stock" data-testid="tab-stock">Stock</TabsTrigger>
        </TabsList>

        {/* ======== SALES REPORT ======== */}
        <TabsContent value="sales">
          <div id="print-area">
            <div className="mb-5 space-y-1 print-header">
              <h2 className="text-xl font-bold">Sales Report</h2>
              <p className="text-sm text-muted-foreground">Sunny Side Up Farm &nbsp;|&nbsp; {dateLabel} &nbsp;|&nbsp; Generated {format(today, "MMM d, yyyy")}</p>
            </div>

            {/* Sales summary cards */}
            <div className="grid grid-cols-3 gap-4 mb-5">
              <Card className="bg-green-50 dark:bg-green-950/30">
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Revenue</p>
                  <p className="text-xl font-bold text-green-700">FRW {totalSales.toFixed(2)}</p>
                </CardContent>
              </Card>
              <Card className="bg-blue-50 dark:bg-blue-950/30">
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Units Sold</p>
                  <p className="text-xl font-bold text-blue-700">{totalEggsSold.toLocaleString()}</p>
                </CardContent>
              </Card>
              <Card className="bg-amber-50 dark:bg-amber-950/30">
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Avg Price</p>
                  <p className="text-xl font-bold text-amber-700">FRW {avgSalePrice.toFixed(2)}</p>
                </CardContent>
              </Card>
            </div>

            <Card className="shadow-sm">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Buyer</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead className="text-right">Unit Price</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSales.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">No sales records in this date range</TableCell>
                      </TableRow>
                    ) : (
                      <>
                        {filteredSales.map(s => (
                          <TableRow key={s.id}>
                            <TableCell>{format(parseISO(s.date), "MMM d, yyyy")}</TableCell>
                            <TableCell><Badge variant="outline" className="capitalize">{s.type || "eggs"}</Badge></TableCell>
                            <TableCell>{s.buyer || "—"}</TableCell>
                            <TableCell className="text-right">{s.quantity.toLocaleString()}</TableCell>
                            <TableCell className="text-right">FRW {parseFloat(s.pricePerUnit).toFixed(2)}</TableCell>
                            <TableCell className="text-right font-bold text-green-600">FRW {parseFloat(s.totalAmount).toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-muted/50 font-bold">
                          <TableCell colSpan={4}>TOTAL</TableCell>
                          <TableCell />
                          <TableCell className="text-right text-green-700 font-bold">FRW {totalSales.toFixed(2)}</TableCell>
                        </TableRow>
                      </>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ======== EXPENSE REPORT ======== */}
        <TabsContent value="expenses">
          <div id="print-area">
            <div className="mb-5 space-y-1">
              <h2 className="text-xl font-bold">Expense Report</h2>
              <p className="text-sm text-muted-foreground">Sunny Side Up Farm &nbsp;|&nbsp; {dateLabel} &nbsp;|&nbsp; Generated {format(today, "MMM d, yyyy")}</p>
            </div>

            {/* Category breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
              {Object.entries(expenseByCategory).map(([cat, amount]) => (
                <Card key={cat} className="bg-red-50 dark:bg-red-950/30">
                  <CardContent className="pt-3 pb-2">
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider capitalize">{cat.replace(/_/g, " ")}</p>
                    <p className="text-lg font-bold text-red-700">FRW {amount.toFixed(2)}</p>
                  </CardContent>
                </Card>
              ))}
              {Object.keys(expenseByCategory).length === 0 && (
                <Card className="col-span-3 bg-muted/30">
                  <CardContent className="py-6 text-center text-muted-foreground text-sm">No expenses in this period</CardContent>
                </Card>
              )}
            </div>

            <Card className="shadow-sm">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allExpenseRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">No expense records in this date range</TableCell>
                      </TableRow>
                    ) : (
                      <>
                        {allExpenseRows.map(e => (
                          <TableRow key={e.id}>
                            <TableCell>{format(parseISO(e.date), "MMM d, yyyy")}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">{e.category.replace(/_/g, " ")}</Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">{e.notes}</TableCell>
                            <TableCell className="text-right font-bold text-red-600">FRW {e.amount.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="bg-muted/50 font-bold">
                          <TableCell colSpan={3}>TOTAL</TableCell>
                          <TableCell className="text-right text-red-700 font-bold">FRW {totalExpenses.toFixed(2)}</TableCell>
                        </TableRow>
                      </>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ======== STOCK REPORT ======== */}
        <TabsContent value="stock">
          <div id="print-area">
            <div className="mb-5 space-y-1">
              <h2 className="text-xl font-bold">Stock Report</h2>
              <p className="text-sm text-muted-foreground">Sunny Side Up Farm &nbsp;|&nbsp; Generated {format(today, "MMM d, yyyy")} (current snapshot)</p>
            </div>

            {/* Stock summary cards */}
            <div className="grid grid-cols-3 gap-4 mb-5">
              <Card className="bg-blue-50 dark:bg-blue-950/30">
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Total Products</p>
                  <p className="text-xl font-bold">{(stockSummary || []).length}</p>
                </CardContent>
              </Card>
              <Card className="bg-amber-50 dark:bg-amber-950/30">
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Low Stock</p>
                  <p className="text-xl font-bold text-amber-700">{lowStockCount}</p>
                </CardContent>
              </Card>
              <Card className="bg-green-50 dark:bg-green-950/30">
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Stock Value</p>
                  <p className="text-xl font-bold text-green-700">FRW {totalStockValue.toFixed(2)}</p>
                </CardContent>
              </Card>
            </div>

            <Card className="shadow-sm">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Feed Type</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Balance</TableHead>
                      <TableHead className="text-right">Min Level</TableHead>
                      <TableHead className="text-right">Reorder At</TableHead>
                      <TableHead className="text-right">Unit Cost</TableHead>
                      <TableHead className="text-right">Value</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(stockSummary || []).length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">No stock data available</TableCell>
                      </TableRow>
                    ) : (
                      <>
                        {(stockSummary as any[]).map((s: any) => {
                          const value = s.stockBalance * parseFloat(s.costPerUnit || "0");
                          return (
                            <TableRow key={s.id}>
                              <TableCell className="font-medium">{s.name}</TableCell>
                              <TableCell>{s.category || "—"}</TableCell>
                              <TableCell className={`text-right font-bold ${s.isCriticalStock ? "text-red-600" : s.isLowStock ? "text-amber-600" : "text-green-600"}`}>
                                {s.stockBalance} {s.unit}
                              </TableCell>
                              <TableCell className="text-right text-red-500">{s.minimumStockLevel ?? 50} {s.unit}</TableCell>
                              <TableCell className="text-right text-amber-600">{s.reorderPoint} {s.unit}</TableCell>
                              <TableCell className="text-right">FRW {parseFloat(s.costPerUnit || "0").toFixed(2)}</TableCell>
                              <TableCell className="text-right font-medium">FRW {value.toFixed(2)}</TableCell>
                              <TableCell>
                                <Badge className={s.isCriticalStock ? "bg-red-100 text-red-700 border-red-200" : s.isLowStock ? "bg-amber-100 text-amber-700 border-amber-200" : "bg-green-100 text-green-700 border-green-200"} variant="outline">
                                  {s.isCriticalStock ? "Critical" : s.isLowStock ? "Low" : "OK"}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                        <TableRow className="bg-muted/50 font-bold">
                          <TableCell colSpan={6}>TOTAL STOCK VALUE</TableCell>
                          <TableCell className="text-right text-green-700 font-bold">FRW {totalStockValue.toFixed(2)}</TableCell>
                          <TableCell />
                        </TableRow>
                      </>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
