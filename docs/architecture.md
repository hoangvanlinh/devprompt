# 🧩 Architecture

## 📦 Overview

Extension gồm 3 phần chính:

1. UI Layer
2. Core Engine
3. (Optional) AI Layer

---

## 🖥️ 1. UI Layer

### Components
- Command Palette
- Quick Pick
- Input Box

### Responsibilities
- Nhận input user
- Hiển thị output prompt

---

## ⚙️ 2. Core Engine

### Modules

#### promptEngine.ts
- Xử lý logic chính
- Map intent → template

#### templates.ts
- Danh sách prompt mẫu

#### contextExtractor.ts
- Lấy context từ VS Code:
  - language
  - selected text

---

## 🔌 3. AI Layer (Optional)

### Options
- API (cloud)
- Local model

### Responsibilities
- Rewrite prompt
- Enhance quality

---

## 🔄 Data Flow

User Input  
→ Context Extractor  
→ Prompt Engine  
→ Output Prompt  

---

## 🗂️ Suggested Structure

src/
├── extension.ts
├── promptEngine.ts
├── contextExtractor.ts
├── templates.ts

---

## ⚠️ Considerations

- Không phụ thuộc backend (MVP)
- Performance nhanh (<100ms)
- Không block UI