const express = require('express');
const multer = require('multer');
const path = require('path');
const { createWorker } = require('tesseract.js');
const auth = require('../middleware/auth');
const { Document } = require('../models/db');
const router = express.Router();

// 配置multer存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'server/uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });

// 获取所有文档
router.get('/', auth, async (req, res) => {
  try {
    const documents = await Document.findAll();
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 获取单个文档
router.get('/:id', auth, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    res.json(document);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 上传文档并进行OCR识别
router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    const { title, description } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    // 执行OCR识别
    const worker = createWorker();
    await worker.load();
    await worker.loadLanguage('chi_sim+eng');
    await worker.initialize('chi_sim+eng');
    
    const { data: { text } } = await worker.recognize(req.file.path);
    await worker.terminate();
    
    // 创建文档记录
    const document = await Document.create({
      title,
      description,
      filePath: req.file.filename,
      fileType: req.file.mimetype,
      ocrText: text,
      uploadedBy: req.user.id
    });
    
    res.status(201).json(document);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// 更新文档信息
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, description } = req.body;
    const document = await Document.update(req.params.id, { title, description });
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    
    res.json(document);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 删除文档
router.delete('/:id', auth, async (req, res) => {
  try {
    const document = await Document.delete(req.params.id);
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }
    
    // 可选：删除实际文件
    // const fs = require('fs');
    // fs.unlinkSync(`server/uploads/${document.filePath}`);
    
    res.json({ message: 'Document deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// 搜索文档
router.get('/search/:query', auth, async (req, res) => {
  try {
    const documents = await Document.search(req.params.query);
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
