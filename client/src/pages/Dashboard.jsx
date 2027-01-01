import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownLeft,
  MoreHorizontal,
} from "lucide-react";

function Dashboard() {
  const transactions = [
    {
      merchant: "Zomato",
      category: "Food",
      date: "Today, 03:53 PM",
      amount: "-$455",
      type: "Debit",
    },
    {
      merchant: "Salary",
      category: "Income",
      date: "Yesterday",
      amount: "+₹25,000",
      type: "credit",
    },
    {
      merchant: "Amazon",
      category: "Shopping",
      date: "Nov 30, 2026",
      amount: "-₹1,299",
      type: "debit",
    },
    {
      merchant: "Uber",
      category: "Transport",
      date: "Nov 29, 2026",
      amount: "-₹230",
      type: "debit",
    },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Here's what's happening with your money</p>
        </div>

        <button className="date-button">December 2026</button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Total Balance</span>
            <Wallet size={21} />
          </div>

          <h2>$37,728</h2>
          <p className="stat-note">Your current balance</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Total Income</span>
            <TrendingUp size={21} />
          </div>

          <h2>$25,089</h2>
          <p className="stat-note-positive">
            <ArrowUpRight size={21} /> Money received this month
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Total Expense</span>
            <TrendingDown size={21} />
          </div>

          <h2>$13,455</h2>
          <p className="stat-note-negative">
            <ArrowUpRight size={21} /> Money spent this month
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Savings</span>
            <Wallet size={21} />
          </div>

          <h2>$21,543</h2>
          <p className="stat-note">Income minus expenses</p>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <div>
            <h2>Recent Transactions</h2>
            <p>Your latest financial activity</p>
          </div>

          <button className="view-all">View All</button>
        </div>

        <div className="transaction-table">
          <div className="transaction-row table-heading">
            <span>Transaction</span>
            <span>Category</span>
            <span>Date</span>
            <span>Amount</span>
            <span></span>
          </div>

          {transactions.map((transaction, index) => (
            <div className="transaction-row" key={index}>
              <div className="transaction-merchant">
                <div className={`transaction-icon ${transaction.type}`}>
                  {transaction.type === "credit" ? (
                    <ArrowDownLeft size={19} />
                  ) : (
                    <ArrowUpRight size={19} />
                  )}
                </div>

                <strong>{transaction.merchant}</strong>
              </div>

              <span className="transaction-category">
                {transaction.category}
              </span>

              <span className="transaction-date">{transaction.date}</span>

              <strong
                className={
                  transaction.type === "credit"
                    ? "amount-credit"
                    : "amount-debit"
                }
              >{transaction.amount}</strong>

              <MoreHorizontal size={20} className="more-icon" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard