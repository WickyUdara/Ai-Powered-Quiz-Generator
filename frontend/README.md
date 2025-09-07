# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

Here’s a **`README.md`** file covering both **FastAPI** and **Vite + React**, including virtual environment setup, dependencies installation, and running both apps.  

---


## Frontend (Vite + React)  

### 1. Install Dependencies  
```bash
cd frontend
npm install
```

### 2. Run Vite Development Server  
```bash
npm run dev
```

### 3. Build for Production  
```bash
npm run build
```

### 4. Preview Production Build  
```bash
npm run preview
```

### 5. Environment Variables  
Create a `.env` file in the `frontend` folder with:  
```env
VITE_API_URL=http://localhost:8000
```

---
