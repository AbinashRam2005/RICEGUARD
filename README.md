# 🌾 RiceGuard-AI

RiceGuard-AI is an intelligent web application designed to detect and predict diseases in rice plants using state-of-the-art Machine Learning models. Empowering farmers and agricultural experts with quick and accurate disease identification, this tool helps in taking timely preventive measures to protect crop yields.

## 🚀 Features

- **Upload & Predict**: Easily upload images of damaged rice leaves and get instant predictions.
- **High Accuracy Model**: Powered by a finely tuned Keras deep learning model.
- **FastAPI Backend**: Fast, asynchronous, and robust backend handling model inference.
- **React + Vite Frontend**: Modern, lightning-fast, and responsive user interface crafted with Tailwind CSS.
- **Beautiful UI/UX**: Designed to be intuitive and visually pleasing.

---

## 🛠️ Technology Stack

**Client:**
- React 19
- Vite
- Tailwind CSS v4

**Server:**
- Python 3.x
- FastAPI
- Keras (TensorFlow) for Inference
- Uvicorn

---

## ⚙️ Local Setup & Installation

To run this project locally, follow these steps:

### Prerequisites
- Node.js (v18+ recommended)
- Python 3.8+

### 1. Clone the repository
```bash
git clone https://github.com/codingwithsubhransu/RiceGuard-AI.git
cd RiceGuard-AI
```

### 2. Setup the Client Setup
```bash
cd client
npm install
npm run dev
```
*The client will start running at `http://localhost:5173/` by default.*

### 3. Setup the Server Setup
```bash
cd server
python -m venv .venv
# Activate the virtual environment:
# On Windows:
.venv\Scripts\activate
# On macOS/Linux:
source .venv/bin/activate

pip install fastapi uvicorn python-multipart tensorflow keras
# Run the FastAPI server:
uvicorn main:app --reload
```
*The API will be available at `http://localhost:8000/`. You can view the API documentation at `http://localhost:8000/docs`.*

---

## 📂 Project Structure

```
RiceGuard-AI/
├── client/                 # React frontend
│   ├── src/                # Source files
│   ├── public/             # Static assets
│   ├── package.json        # Node dependencies
│   └── vite.config.js      # Vite configuration
├── server/                 # FastAPI backend
│   ├── app/                # Application routes and services
│   ├── ml_model/           # Keras trained models
│   ├── main.py             # Entry point for backend
│   └── requirements.txt    # (if available) Python dependencies
└── README.md
```

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
Feel free to check the [issues page](https://github.com/codingwithsubhransu/RiceGuard-AI/issues) if you want to contribute.

## 📝 License

This project is licensed under the MIT License.

---
*Built with ❤️ for a better agricultural future.*
