import express from "express";

const app = express();
app.use(express.json());

const cards = [
  {
    number: "1001",
    pin: "1234",
    owner: "Бат",
    balance: 50000,
    isLocked: false,
    tryCount: 0,
  },
  {
    number: "1002",
    pin: "5678",
    owner: "Сараа",
    balance: 200000,
    isLocked: false,
    tryCount: 0,
  },
  {
    number: "1003",
    pin: "0000",
    owner: "Номин",
    balance: 0,
    isLocked: false,
    tryCount: 0,
  },
];
const logger = (req, res, next) => {
  console.log("method: ", req.method, " url ", req.url);
  next();
};
app.use(logger);
const checkCard = (req, res, next) => {
  const card = cards.find((card) => card.number === req.body.number);
  if (!card) {
    return res.status(400).json({ errorMessage: "Карт олдсонгүй" });
  }
  req.card = card;
  next();
};
const checkPin = (req, res, next) => {
  if (req.card.isLocked) {
    console.log(req.card.isLocked);

    return res.status(403).json({ errorMessage: "Карт түгжигдсэн байна" });
  }
  if (req.body.pin !== req.card.pin) {
    req.card.tryCount++;

    if (req.card.tryCount >= 3) {
      req.card.isLocked = true;
      return res.status(403).json({ errorMessage: "Карт түгжигдлээ" });
    }
    return res.status(400).json({
      errorMessage: "PIN код буруу байна",
      remainingAttempts: 3 - req.card.tryCount,
    });
  }
  req.card.tryCount = 0;
  next();
};
const checkBalance = (req, res, next) => {
  if (!amount)
    return res.status(400).json({ errorMessage: "Мөнгөн дүнгээ оруул" });
  const amount = Number(req.body.amount);
  if (amount <= 0) {
    return res.status(400).json({ errorMessage: "Мөнгөн дүн буруу байна" });
  }
  if (req.card.balance < amount) {
    return res.status(400).json({ errorMessage: "Үлдэгдэл хүрэлцэхгүй байна" });
  }
  next();
};
app.get("/", (req, res) => {
  res.status(200).json({ message: "ATM ажиллаж байна" });
});
app.post("/balance", checkCard, checkPin, (req, res) => {
  res.status(200).json({
    message: "Амжилттай",
    owner: req.card.owner,
    balance: req.card.balance,
  });
});
app.post("/deposit", checkCard, checkPin, (req, res) => {
  req.card.balance += Number(req.body.amount);
  res.status(200).json({
    message: "Мөнгө амжилттай нэмлээ",
    owner: req.card.owner,
    deposit: Number(req.body.amount),
    remainingBalance: req.card.balance,
  });
});
app.post("/withdraw", checkCard, checkPin, checkBalance, (req, res) => {
  const amount = Number(req.body.amount);
  req.card.balance -= amount;
  res.status(200).json({
    message: "Мөнгө амжилттай авлаа",
    owner: req.card.owner,
    withdrawn: amount,
    remainingBalance: req.card.balance,
  });
});

app.listen(4000, () => {});
