import React, { useState, useEffect, useCallback } from 'react';
import { HardDrive, Download, FileSpreadsheet, ImageIcon, FileText, RefreshCw } from 'lucide-react';

export function OutputsList({ refreshKey, backend = '' }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOutputs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${backend}/api/outputs`);
      const data = await res.json();
      setFiles(data);
    } catch {
      setFiles([]);
    } finally {
      setLoading(false);
    }
  }, [backend]);

  useEffect(() => {
    fetchOutputs();
  }, [refreshKey, fetchOutputs]);

  const getFileIcon = (filename) => {
    if (filename.endsWith('.xlsx') || filename.endsWith('.csv'))
      return <FileSpreadsheet size={16} color="var(--accent-emerald)" />;
    if (filename.endsWith('.png') || filename.endsWith('.jpg'))
      return <ImageIcon size={16} color="var(--accent-cyan)" />;
    return <FileText size={16} color="var(--text-muted)" />;
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="glass-card" style={{ marginTop: '2rem' }}>
      <div
        className="card-header"
        style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1.25rem' }}
      >
        <h3 className="section-title" style={{ marginBottom: 0 }}>
          <HardDrive size={20} color="var(--accent-cyan)" />
          Relatórios &amp; Capturas Gerados
        </h3>
        <button
          className="btn btn-secondary"
          onClick={fetchOutputs}
          style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', display: 'flex', gap: '0.4rem', alignItems: 'center' }}
        >
          <RefreshCw size={14} /> Atualizar
        </button>
      </div>

      <div style={{ padding: '0 1.5rem 1.5rem', overflowX: 'auto' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Carregando arquivos...
          </div>
        ) : files.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Nenhum arquivo gerado ainda. Execute uma automação para ver os resultados aqui.
          </div>
        ) : (
          <table className="outputs-table">
            <thead>
              <tr>
                <th>Arquivo</th>
                <th>Criado em</th>
                <th>Tamanho</th>
                <th style={{ textAlign: 'right' }}>Ação</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file, idx) => (
                <tr key={idx}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500 }}>
                      {getFileIcon(file.filename)}
                      {file.filename}
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {new Date(file.createdAt).toLocaleString('pt-BR')}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {formatSize(file.size)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <a
                      href={`${backend}${file.url}`}
                      download
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', textDecoration: 'none' }}
                    >
                      <Download size={14} /> Baixar
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
