const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/bankDB")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

const accountSchema = new mongoose.Schema({
  name: String,
  balance: Number
});

const Account = mongoose.model("Account", accountSchema);

app.post("/transfer", async (req, res) => {
  const { from, to, amount } = req.body;
  if (!from || !to || !amount || amount <= 0)
    return res.status(400).json({ message: "Invalid transfer details" });

  try {
    const sender = await Account.findOne({ name: from });
    const receiver = await Account.findOne({ name: to });

    if (!sender || !receiver)
      return res.status(404).json({ message: "One or both accounts not found" });

    if (sender.balance < amount)
      return res.status(400).json({ message: "Insufficient balance" });

    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save();
    await receiver.save();

    res.json({
      message: "Transfer successful",
      sender: { name: sender.name, balance: sender.balance },
      receiver: { name: receiver.name, balance: receiver.balance }
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.get("/accounts", async (req, res) => {
  const accounts = await Account.find();
  res.json(accounts);
});

app.post("/create", async (req, res) => {
  const { name, balance } = req.body;
  const acc = new Account({ name, balance });
  await acc.save();
  res.json({ message: "Account created", account: acc });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
