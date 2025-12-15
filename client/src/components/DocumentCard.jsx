import React from 'react';
import { useNavigate } from 'react-router-dom';

const DocumentCard = ({ document }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/document/${document.id}`);
  };

  return (
    <div 
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg cursor-pointer transition-shadow duration-200"
      onClick={handleClick}
    >
      <h3 className="text-lg font-semibold text-gray-800 mb-2 truncate">{document.title}</h3>
      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{document.description}</p>
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{new Date(document.createdAt).toLocaleDateString()}</span>
        <span>{document.fileType}</span>
      </div>
    </div>
  );
};

export default DocumentCard;
