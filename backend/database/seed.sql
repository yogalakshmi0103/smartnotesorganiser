-- ============================================================================
-- Smart Notes Organizer - MySQL Seed Data
-- ============================================================================

USE smart_notes_db;

-- Seed Default User (Password: password123 hashed)
INSERT INTO users (id, name, email, password_hash, role, semester, department) VALUES
(1, 'Alex Pandian', 'alex.student@engg.edu', '$2a$10$wE4S49S72k6.uK/O51u27.qJ6n6kX1R66bZ.M7qK9n0vA8r59XJ9e', 'Engineering Student', 5, 'Computer Science & Engineering')
ON DUPLICATE KEY UPDATE id=id;

-- Seed Subjects
INSERT INTO subjects (id, user_id, subject_name, subject_code, semester, color_code) VALUES
(1, 1, 'Database Management Systems (DBMS)', 'CS501', 5, '#6366f1'),
(2, 1, 'Operating Systems (OS)', 'CS502', 5, '#8b5cf6'),
(3, 1, 'Computer Networks (CN)', 'CS503', 5, '#06b6d4'),
(4, 1, 'Artificial Intelligence (AI)', 'CS504', 5, '#10b981'),
(5, 1, 'Java & Object Oriented Programming', 'CS505', 5, '#f59e0b')
ON DUPLICATE KEY UPDATE id=id;

-- Seed Notes
INSERT INTO notes (id, user_id, subject_id, category_name, title, description, file_type, file_url, file_size, is_favorite, is_bookmarked) VALUES
(1, 1, 1, 'Unit 1', 'Unit 1: ER Diagram & Relational Algebra HandWritten Notes', 'Complete ER model, keys, relational operators and tuples.', 'pdf', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', '4.2 MB', TRUE, TRUE),
(2, 1, 1, 'Unit 2', 'Unit 2: Normalization (1NF, 2NF, 3NF, BCNF) Master Guide', 'Decomposition algorithms and solved exam problems.', 'pdf', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', '3.8 MB', TRUE, TRUE),
(3, 1, 2, 'Unit 2', 'Unit 2: CPU Scheduling Algorithms & Deadlock Prevention', 'Gantt charts for FCFS, SJF, Round Robin and Bankers algorithm.', 'ppt', '#', '6.1 MB', FALSE, TRUE)
ON DUPLICATE KEY UPDATE id=id;

-- Seed Study Progress
INSERT INTO study_progress (id, user_id, subject_id, unit_name, is_completed) VALUES
(1, 1, 1, 'Unit 1: ER Model & Architecture', TRUE),
(2, 1, 1, 'Unit 2: Relational Model & Normalization', TRUE),
(3, 1, 1, 'Unit 3: SQL & Transactions', FALSE),
(4, 1, 1, 'Unit 4: Indexing & Storage', FALSE),
(5, 1, 1, 'Unit 5: Distributed & NoSQL DBs', FALSE),
(6, 1, 2, 'Unit 1: Process Management', TRUE),
(7, 1, 2, 'Unit 2: CPU Scheduling & Deadlock', FALSE),
(8, 1, 2, 'Unit 3: Memory Management & Paging', FALSE),
(9, 1, 2, 'Unit 4: File Systems', FALSE),
(10, 1, 2, 'Unit 5: I/O & Protection', FALSE)
ON DUPLICATE KEY UPDATE id=id;

-- Seed Exam Reminders
INSERT INTO reminders (id, user_id, subject_id, title, exam_date, exam_time, units_to_revise, priority) VALUES
(1, 1, 1, 'DBMS Internal Assessment II', '2026-08-05', '10:00:00', 'Unit 2 & Unit 3', 'high'),
(2, 1, 2, 'Operating Systems Lab Practical Exam', '2026-08-12', '14:00:00', 'Unit 1 & Unit 2', 'medium')
ON DUPLICATE KEY UPDATE id=id;

-- Seed Question Papers (PYQs)
INSERT INTO question_papers (id, subject_id, year, exam_type, title, download_url) VALUES
(1, 1, '2025', 'End Semester University Exam', 'DBMS Nov/Dec 2025 Solved Paper', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'),
(2, 2, '2024', 'End Semester University Exam', 'Operating Systems May/June 2024 Question Paper', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf')
ON DUPLICATE KEY UPDATE id=id;
