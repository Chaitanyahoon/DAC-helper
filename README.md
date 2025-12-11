# DAC-helper

A **PG-DAC Study Notes & Quiz App** with local AI-powered MCQ generation.

## ✨ Features

- 📝 **Notes Management** - Create and organize study notes by subject (Java, DBMS, Web, etc.)
- 📄 **Materials Upload** - Upload PDFs or paste text for quiz content
- 🧠 **AI Quiz Generation** - Local Ollama AI generates intelligent MCQs
- 📋 **Sticky Board** - Quick notes and reminders
- 📊 **Progress Tracking** - Track your quiz scores

## 🛠 Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: TailwindCSS + Framer Motion
- **AI**: Ollama (local, phi3 model)
- **Storage**: LocalStorage (fully offline)

---

## 🚀 How to Run Locally

### Step 1: Clone the repo
```bash
git clone https://github.com/Chaitanyahoon/DAC-helper.git
cd DAC-helper
```

### Step 2: Install dependencies
```bash
npm install
```

### Step 3: Install Ollama (for AI Quiz)
1. Download from: https://ollama.com/download
2. Install and run it

### Step 4: Pull the AI model
```bash
ollama pull phi3
```

### Step 5: Start Ollama server
```bash
ollama serve
```
> Keep this terminal open!

### Step 6: Start the app
```bash
npm run dev
```

### Step 7: Open in browser
```
http://localhost:5173
```

---

## 📖 Usage

1. **Add Notes**: Click "Add Note" and enter your study content
2. **Upload PDFs**: Go to Materials → Upload or Paste text
3. **Take Quiz**: Go to Quiz → Select subject → Choose 5 questions → Start!
4. **Review Results**: See score and try again with new questions

---

## ⚡ Speed Tips

- Use **5 questions** for faster generation (~30 sec)
- 10 questions takes ~60 seconds on CPU
- If you have a GPU, Ollama uses it automatically (10x faster)

---

## 📁 Project Structure

```
src/
├── components/     # UI components
├── context/        # React context (AppContext)
├── pages/          # Main pages (Dashboard, Quiz, etc.)
├── services/       # Ollama AI service
└── types/          # TypeScript interfaces
```

---

## 📜 License

MIT
