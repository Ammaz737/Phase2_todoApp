---
name: database-skill
description: Design relational databases, create tables, write migrations and build scalable schemas. Use for backend and full-stack projects.
---

# Database Skill – Tables, Migrations & Schema Design

## Instructions

1. **Schema Structure**
   - Normalize data (1NF → 3NF)
   - Define proper relationships
   - Use meaningful naming conventions

2. **Table Design**
   - Primary & foreign keys
   - Indexing strategy
   - Constraints (NOT NULL, UNIQUE, CHECK)

3. **Migrations**
   - Version controlled changes
   - Up & down scripts
   - Safe data transformations

4. **Query Considerations**
   - Performance optimization
   - Avoid N+1 problems
   - Proper joins & transactions

## Best Practices
- Never store calculated data unless required
- Use timestamps for auditing
- Soft deletes instead of hard deletes
- Keep migrations reversible
- Plan for scalability early

## Example Structure

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  total DECIMAL(10,2),
  status VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
