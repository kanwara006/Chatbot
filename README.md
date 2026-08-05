# การพัฒนาระบบ AI Chatbot กองทุนเงินให้กู้ยืมเพื่อการศึกษา (กยศ.) โดยใช้เทคโนโลยี Retrieval-Augmented Generation (RAG)
### กรณีศึกษา มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี (Student Loan RAG Chatbot Prototype Demo)

> ⚠️ **ข้อความแจ้งเตือน (Disclaimer):** ข้อมูล Seed Data และเอกสารในตัวเดโม่นี้จัดทำขึ้นเป็น **"ข้อมูลตัวอย่างสำหรับการสาธิตต้นแบบระบบ RAG เท่านั้น"** มิใช่ประกาศทางกฎหมายหรือประกาศล่าสุดอย่างเป็นทางการจากกองทุน กยศ. หรือมหาวิทยาลัยสงขลานครินทร์

---

## 📌 1. วัตถุประสงค์ของโปรเจกต์ (Project Objectives)

1. สร้างระบบต้นแบบ AI Chatbot สำหรับตอบคำถามเกี่ยวกับทุนการศึกษา กยศ. สำหรับนักศึกษา มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี
2. ประยุกต์ใช้เทคโนโลยี **Retrieval-Augmented Generation (RAG)** เพื่อสืบค้นข้อมูลจากฐานความรู้ (ChromaDB + SQLite) แล้วสังเคราะห์คำตอบที่มี **แหล่งอ้างอิง (Source Citations)** ชัดเจน
3. ป้องกันการสร้างข้อมูลเท็จ (Hallucination) ของ AI โดยมีระบบ Guardrail Fallback เมื่อค้นไม่พบข้อมูลในฐานความรู้
4. มีระบบบริหารจัดการฐานความรู้ (Knowledge Base Management) และระบบเก็บข้อเสนอแนะประเมินผล (Feedback System) สำหรับผู้ดูแลระบบ (Admin)

---

## 🛠️ 2. เทคโนโลยีที่ใช้ (Tech Stack)

### Frontend:
- **Core Framework**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS (ธีม PSU Navy & Sky Blue), Lucide React Icons
- **Routing & HTTP**: React Router v6, Axios

### Backend:
- **Core Framework**: Python 3.10+, FastAPI, Uvicorn
- **ORM & Validation**: SQLAlchemy, Pydantic v2
- **Security**: Passlib (bcrypt password hashing), Python-Jose (JWT Authentication)
- **Document Processing**: PyPDF

### Database & Vector Store:
- **Relational Database**: SQLite (สำหรับเก็บ Admins, Documents, Chunks, Messages, Feedbacks)
- **Vector Database**: ChromaDB (สำหรับเก็บ Text Embeddings และทำ Cosine Similarity Search)

### RAG & AI Pipeline:
- **Embedding Engine**: Lightweight Hash/N-Gram Local Embeddings (ทำงาน 100% Offline)
- **LLM Engine**: **Local Mock AI Synthesis Mode** (ไม่ต้องใช้ API Key) และรองรับการเชื่อมต่อ OpenAI / Gemini API ภายหลัง

---

## 📂 3. โครงสร้างโปรเจกต์ (Directory Structure)

```
student-loan-rag-chatbot/
├── frontend/                     # React + TypeScript Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/            # ChatBubble, MessageInput, SuggestedQuestions, SourceCard, FeedbackModal
│   │   │   ├── admin/           # Sidebar, Header, AdminLayout
│   │   │   └── common/          # Button, Input, Select, Modal, Card, Table, Badge, Loading, EmptyState, ErrorMessage
│   │   ├── pages/               # ChatPage, LoginPage, DashboardPage, KnowledgeListPage, KnowledgeAddPage, KnowledgeDetailPage, ConversationListPage, FeedbackListPage, SettingsPage
│   │   ├── routes/              # ProtectedRoute, App.tsx
│   │   ├── services/            # api.ts, authService.ts, chatService.ts, documentService.ts, feedbackService.ts
│   │   ├── types/               # TypeScript Interface definitions
│   │   ├── utils/               # formatters.ts
│   │   ├── constants/           # sampleQuestions.ts
│   │   ├── index.css
│   │   └── main.tsx
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── .env.example
│
├── backend/                      # FastAPI Python Backend
│   ├── app/
│   │   ├── api/                 # API Routes (auth, chat, documents, dashboard, conversations, feedback)
│   │   ├── core/                # config.py, security.py
│   │   ├── database/            # session.py, base.py
│   │   ├── models/              # SQLAlchemy models (admin, document, conversation, feedback)
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── services/            # auth_service.py
│   │   ├── rag/                 # Modular RAG Components (document_loader, text_cleaner, text_splitter, embedding_service, vector_store, retriever, prompt_builder, llm_service, rag_service)
│   │   └── main.py              # FastAPI Main Entry
│   ├── uploads/                 # Storage for uploaded PDF/TXT files
│   ├── chroma_data/             # ChromaDB Persistent Vector Store
│   ├── seed_script.py           # Auto DB & Vector Seeding Script
│   ├── requirements.txt
│   └── .env.example
│
├── docker-compose.yml
└── README.md
```

---

## ⚡ 4. ขั้นตอนการติดตั้งและการรันระบบ (Setup & Running)

### 4.1 เตรียมความพร้อมของ Backend (Python FastAPI)

1. เข้าไปยังโฟลเดอร์ `backend`:
```bash
cd backend
```

2. สร้าง Virtual Environment และเปิดใช้งาน:
```bash
# บน Windows PowerShell:
python -m venv venv
.\venv\Scripts\activate

# บน macOS/Linux:
python3 -m venv venv
source venv/bin/activate
```

3. ติดตั้งไลบรารีที่จำเป็น:
```bash
pip install -r requirements.txt
```

4. คัดลอกไฟล์ตั้งค่าสภาพแวดล้อม `.env`:
```bash
# บน Windows PowerShell:
copy .env.example .env

# บน macOS/Linux:
cp .env.example .env
```

5. **เพิ่มข้อมูลตัวอย่าง (Seed Data) เข้า SQLite และ ChromaDB:**
```bash
python seed_script.py
```

6. เริ่มรัน Backend Server:
```bash
uvicorn app.main:app --reload --port 8000
```
*(Backend จะทำงานอยู่ที่: http://localhost:8000)*

---

### 4.2 เตรียมความพร้อมของ Frontend (React + Vite)

1. เปิด Terminal ใหม่แล้วเข้าไปยังโฟลเดอร์ `frontend`:
```bash
cd frontend
```

2. คัดลอกไฟล์ `.env`:
```bash
# บน Windows PowerShell:
copy .env.example .env

# บน macOS/Linux:
cp .env.example .env
```

3. ติดตั้ง Node Packages:
```bash
npm install
```

4. เริ่มรัน Frontend Dev Server:
```bash
npm run dev
```
*(Frontend จะทำงานอยู่ที่: http://localhost:3000)*

---

## 🌐 5. URL สำหรับเข้าใช้งานตัวเดโม่ (Demo Links & Credentials)

| ส่วนของระบบ | URL | ข้อมูลเข้าสู่ระบบ |
| :--- | :--- | :--- |
| **หน้า Chatbot นักศึกษา** | [http://localhost:3000/chat](http://localhost:3000/chat) | เข้าใช้งานได้ทันที |
| **หน้า Admin Login** | [http://localhost:3000/admin/login](http://localhost:3000/admin/login) | **Username:** `admin`<br>**Password:** `admin123` |
| **หน้า Admin Dashboard** | [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard) | ต้อง Login ก่อนเข้าใช้งาน |
| **Swagger API Docs** | [http://localhost:8000/docs](http://localhost:8000/docs) | ระบบ API Documentation |

---

## 🧪 6. ลำดับขั้นตอนการสาธิตอาจารย์ (Demonstration Flow)

1. **การ Login ผู้ดูแลระบบ:**
   - เปิดไปที่ `http://localhost:3000/admin/login`
   - กรอก `admin` / `admin123` ระบบจะทำการตรวจสอบรหัสผ่านด้วย Password Hashing และออก Token
2. **หน้า Dashboard:**
   - ตรวจสอบจำนวนเอกสาร (10 ฉบับ) จำนวน Chunk และสถิติคำถาม
3. **การเพิ่มเอกสารฐานความรู้ใหม่:**
   - เปิดไปที่ `http://localhost:3000/admin/knowledge/add`
   - ทดลองอัปโหลดไฟล์ PDF/TXT หรือกรอก FAQ ใหม่
   - สังเกตระบบตัดแบ่ง Chunk สร้าง Vector ID และปรับสถานะเป็น `ready`
4. **การถามตอบในหน้า Chatbot:**
   - เปิดไปที่ `http://localhost:3000/chat`
   - กดเลือกคำถามแนะนำ เช่น *"ใครสามารถสมัครกู้ กยศ. ได้บ้าง"* หรือ *"ต้องใช้เอกสารอะไรในการสมัคร"*
   - ตรวจสอบคำตอบของ AI และ **การแสดง Source Card** (ชื่อเอกสาร, หน้า, % คะแนนความเกี่ยวข้อง)
5. **การให้ Feedback:**
   - ทดลองกดปุ่ม **ถูกใจ** หรือ **ไม่ถูกใจ**
   - เมื่อกด **ไม่ถูกใจ** ระบบจะแสดง Modal ให้เลือกเหตุผล (เช่น คำตอบไม่ตรงคำถาม, ข้อมูลไม่ครบ)
   - เปิดไปที่ `http://localhost:3000/admin/feedback` เพื่อดูรายงาน Feedback
6. **ทดสอบ Guardrail เมื่อไม่มีข้อมูลในฐานความรู้:**
   - พิมพ์ถามคำถามที่ไม่อยู่ในฐานความรู้ กยศ. เช่น *"ขอสูตรทำต้มยำกุ้ง"* หรือ *"แนะนำร้านอาหาร"*
   - ระบบจะตอบว่า: **“ไม่พบข้อมูลที่เพียงพอในฐานความรู้ กรุณาติดต่อเจ้าหน้าที่ กยศ. หรือเจ้าหน้าที่ของสถานศึกษาเพื่อสอบถามข้อมูลเพิ่มเติม”** โดยไม่สร้างคำตอบเท็จ

---

## 🤖 7. โหมดการทำงานของ AI (Mock Mode vs Real LLM API)

- **Mock AI Mode / Local Demo Mode (ค่าเริ่มต้น):**
  - ไม่ต้องใส่ API Key ระบบจะสังเคราะห์คำตอบจาก Text Chunks ที่ค้นพบใน ChromaDB โดยตรง ทำให้รันแบบ Offline สำหรับการสาธิตได้ 100%
- **เปิดใช้งาน Real LLM (OpenAI หรือ Gemini API):**
  - แก้ไขไฟล์ `backend/.env`:
    ```env
    LLM_PROVIDER="openai" # หรือ "gemini"
    OPENAI_API_KEY="sk-proj-xxxxxxxxxxxx"
    ```
  - รีสตาร์ท Backend Server ระบบจะเปลี่ยนไปเรียกใช้ AI Model จริงโดยอัตโนมัติ

---

## 🔧 8. การแก้ไขปัญหาที่อาจพบ (Troubleshooting)

1. **พอร์ต 8000 หรือ 3000 ชนกับโปรแกรมอื่น:**
   - สามารถเปลี่ยนพอร์ตใน `backend/app/main.py` หรือ `frontend/vite.config.ts` ได้
2. **ขึ้น Error CORS หรือ Fetch Data ไม่สำเร็จ:**
   - ตรวจสอบว่า Backend รันอยูที่ `http://localhost:8000` และใน `frontend/.env` กำหนด `VITE_API_BASE_URL=http://localhost:8000/api` เรียบร้อยแล้ว
3. **ต้องการล้างข้อมูลแล้วเพิ่ม Seed Data ใหม่:**
   - ลบไฟล์ `backend/student_loan.db` และโฟลเดอร์ `backend/chroma_data` จากนั้นรัน `python seed_script.py` ใหม่

---

## 🔒 9. ข้อจำกัดของตัวเดโม่ (Prototype Limitations)

- ระบบ Vector Store ใช้โครงสร้าง Embedding แบบคำนวณภายในเครื่องเพื่อความสะดวกรวดเร็วในการสาธิต
- ตัวเดโม่จำกัดสิทธิ์ผู้ดูแลระบบไว้ที่ 1 บัญชีเริ่มต้น (`admin`)
