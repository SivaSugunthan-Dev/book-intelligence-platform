<img width="1366" height="768" alt="Screenshot 3" src="https://github.com/user-attachments/assets/b1fd6dff-1229-4e37-8ecb-a335bd519592" /># 📚 Book Intelligence Platform

AI-powered full-stack web application that scrapes books, generates insights, and answers questions using RAG pipeline.

## 🚀 Features
- Selenium web scraper (books.toscrape.com)
- Django REST Framework backend
- MySQL database + ChromaDB vector store
- RAG pipeline with sentence embeddings
- AI insights: Summary, Genre, Sentiment, Recommendations
- React + Tailwind CSS frontend
- Chat history saved
- Response caching

## 🛠️ Tech Stack
- **Backend:** Django REST Framework, Python
- **Database:** MySQL + ChromaDB
- **Frontend:** React + Tailwind CSS
- **AI:** Google Gemini API
- **Scraping:** Selenium

## ⚙️ Setup Instructions

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate.bat
pip install -r requirements.txt
set GEMINI_API_KEY=your-key-here
python manage.py migrate
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 📡 API Documentation

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/books/ | List all books |
| GET | /api/books/{id}/ | Book detail |
| GET | /api/books/{id}/recommend/ | Recommendations |
| POST | /api/books/scrape/ | Scrape books |
| POST | /api/books/ask/ | RAG Q&A |
| GET | /api/chat/ | Chat history |

## 💬 Sample Q&A

**Q:** What mystery books do you have?
**A:** Based on the collection, mystery books include...

**Q:** Recommend a book with positive tone
**A:** I recommend "Behind Closed Doors"...

## 📸 Screenshots

### Dashboard - Book Library with 40 scraped books
View all books with cover images, ratings and genre tags.
<img width="1366" height="768" alt="Screenshot 1" src="https://github.com/user-attachments/assets/8773d665-b8a2-48fc-a58e-2dedadc9a6ca" />


### Book Detail Page  
Click any book to see AI-generated summary, genre classification, sentiment analysis and recommendations.
<img width="1366" height="768" alt="Screenshot 3" src="https://github.com/user-attachments/assets/5f2f9668-6fb3-4c0f-907c-59084129d71f" />


### Ask AI - RAG Q&A Interface
Type any question about books and get AI answers with source citations powered by RAG pipeline.
<img width="1366" height="768" alt="Screenshot 2" src="https://github.com/user-attachments/assets/dde80396-7997-4d60-a3e6-4095acbb0a4d" />


### Search Feature
Filter books by title, author or genre in real time.
<img width="1366" height="768" alt="Screenshot 4" src="https://github.com/user-attachments/assets/68e0b5f8-e354-4662-83bb-3f69d0cb8049" />

