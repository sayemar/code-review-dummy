import React, { useState } from 'react';

const UploadTextFilePage = () => {
  const [file, setFile] = useState(null);
  const [response, setResponse] = useState('');
      const apiUrl = import.meta.env.VITE_API_URL;


const handleFileChange = (e) => {
  const selectedFile = e.target.files[0];
  if (!selectedFile) return;

  const allowedTypes = [
    'text/plain',            // .txt
    'application/pdf',       // .pdf
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document' // .docx
  ];

  if (allowedTypes.includes(selectedFile.type)) {
    setFile(selectedFile);
  } else {
    alert('Please upload a valid .txt, .pdf or .docx file');
  }
};

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${apiUrl}/chat/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      setResponse(data.content);
    } catch (error) {
      console.error('Upload failed:', error);
      setResponse('Error uploading file.');
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Upload a Text File</h2>
      <input type="file" accept=".txt,.pdf,.docx" onChange={handleFileChange} />
      <button onClick={handleUpload} style={{ marginLeft: '1rem' }}>
        Upload
      </button>
      {response && (
        <div style={{ marginTop: '2rem' }}>
          <h3>Extracted Content:</h3>
          <pre>{response}</pre>
        </div>
      )}
    </div>
  );
};

export default UploadTextFilePage;
