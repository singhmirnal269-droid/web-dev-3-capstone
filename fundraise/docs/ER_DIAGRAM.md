# FundRaise ER Diagram

```mermaid
erDiagram
  USER ||--o{ CAMPAIGN : creates
  USER ||--o{ PLEDGE : supports
  CAMPAIGN ||--o{ PLEDGE : receives
  USER {
    ObjectId _id PK
    string name
    string email UK
    string password
    enum role
    number tokenVersion
  }
  CAMPAIGN {
    ObjectId _id PK
    ObjectId creator FK
    string title
    string description
    string category
    number goal
    date deadline
    enum status
  }
  PLEDGE {
    ObjectId _id PK
    ObjectId campaign FK
    ObjectId supporter FK
    number amount
    string paymentStatus
    string reference UK
  }
```
