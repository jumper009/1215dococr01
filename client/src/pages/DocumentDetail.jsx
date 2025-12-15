import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const DocumentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDocument = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/documents/${id}`);
      setDocument(response.data);
    } catch (err) {
      setError('Failed to fetch document');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocument();
  }, [id]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await axios.delete(`http://localhost:5000/api/documents/${id}`);
        navigate('/dashboard');
      } catch (err) {
        setError('Failed to delete document');
        console.error(err);
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (error || !document) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Document not found'}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* 导航栏 */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-800">档案管理系统</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                返回列表
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                删除档案
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 档案详情 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">{document.title}</h2>
          <p className="text-gray-600 mb-6">{document.description}</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 左侧：文件预览 */}
            <div>
              <h3 className="text-xl font-semibold text-gray-700 mb-4">文件预览</h3>
              <div className="bg-gray-100 p-4 rounded-lg">
                {document.fileType.startsWith('image/') ? (
                  <img 
                    src={`http://localhost:5000/uploads/${document.filePath}`} 
                    alt={document.title} 
                    className="max-w-full h-auto rounded"
                  />
                ) : (
                  <div className="flex justify-center items-center h-48 bg-gray-200 rounded">
                    <p className="text-gray-500">文件类型不支持预览</p>
                  </div>
                )}
                <div className="mt-4 text-sm text-gray-500">
                  <p>文件类型: {document.fileType}</p>
                  <p>上传日期: {new Date(document.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </div>
            
            {/* 右侧：OCR识别结果 */}
            <div>
              <h3 className="text-xl font-semibold text-gray-700 mb-4">OCR识别结果</h3>
              <div className="bg-gray-100 p-4 rounded-lg max-h-96 overflow-y-auto">
                {document.ocrText ? (
                  <pre className="whitespace-pre-wrap text-sm text-gray-800">{document.ocrText}</pre>
                ) : (
                  <p className="text-gray-500">No OCR text available</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentDetail;
