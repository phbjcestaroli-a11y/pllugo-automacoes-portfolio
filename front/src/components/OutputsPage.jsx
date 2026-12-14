import React, { useState, useEffect, useCallback } from 'react';
import { HardDrive, Download, FileSpreadsheet, Image as ImageIcon, FileText, RefreshCw, Search } from 'lucide-react';
import BACKEND from '../config.js';

function getFileIconClass(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  if (['xlsx', 'xls'].includes(ext)) return 'file-icon-xlsx';
  if (['csv'].includes(ext))         return 'file-icon-csv';
  if (['png', 'jpg', 'jpeg', 'gif'].includes(ext)) return 'file-icon-img';
  return 'file-icon-other';
}

function getFileIcon(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  if (['xlsx', 'xls'].includes(ext)) return <FileSpreadsheet size={16} />;
  if (['csv'].includes(ext))         return <FileSpreadsheet size={16} />;
  if (['png', 'jpg', 'jpeg'].includes(ext)) return <ImageIcon size={16} />;
  return <FileText size={16} />;
}

function formatSize(bytes) {
  if (bytes < 1024)    return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

export function OutputsPage({ refreshKey }) {
  const [files, setFiles]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery]     = useState('');

  const fetch_ = useCallback(async () => {
    try {
      setLoading(true);
      const res  = await fetch(`${BACKEND}/api/outputs`);
      const data = await res.json();
      setFiles(data);
    } catch {
      setFiles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch_(); }, [refreshKey, fetch_]);

  const filtered = files.filter(f => f.filename.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      {/* Topbar */}
      <div className="topbar">
        <div>
          <div className="topbar-title">Planilhas Baixadas</div>
          <div className="topbar-subtitle">Todos os relatórios gerados pelas automações JMS</div>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-ghost btn-sm" onClick={fetch_} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <RefreshCw size={14} /> Atualizar
          </button>
        </div>
      </div>

      <div className="page">
        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon"><HardDrive size={20} /></div>
            <div className="stat-label">Total de Arquivos</div>
            <div className="stat-value">{files.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><FileSpreadsheet size={20} /></div>
            <div className="stat-label">Planilhas</div>
            <div className="stat-value">{files.filter(f => f.filename.match(/\.(xlsx|xls|csv)$/i)).length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><ImageIcon size={20} /></div>
            <div className="stat-label">Capturas de Tela</div>
            <div className="stat-value">{files.filter(f => f.filename.match(/\.(png|jpg|jpeg)$/i)).length}</div>
          </div>
        </div>

        {/* Tabela de arquivos */}
        <div className="card">
          <div className="card-head">
            <div className="card-head-title">
              <HardDrive size={16} color="var(--red-brand)" />
              Todos os Arquivos
            </div>

            {/* Busca */}
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input
                type="text"
                placeholder="Buscar arquivo..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                style={{
                  paddingLeft: '2rem', paddingRight: '0.75rem',
                  paddingTop: '0.45rem', paddingBottom: '0.45rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1.5px solid var(--color-border)',
                  fontSize: '0.8rem', fontFamily: 'var(--font)',
                  color: 'var(--gray-800)',
                  outline: 'none',
                  background: 'var(--white)',
                  width: '220px',
                }}
              />
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                {[1, 2, 3].map(i => (
                  <div key={i} className="skeleton" style={{ height: '48px', borderRadius: 'var(--radius-sm)' }} />
                ))}
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><HardDrive size={28} /></div>
              <div className="empty-state-title">
                {query ? 'Nenhum arquivo encontrado' : 'Nenhum arquivo gerado ainda'}
              </div>
              <div className="empty-state-text">
                {query ? 'Tente um termo diferente.' : 'Execute uma automação para ver as planilhas aqui.'}
              </div>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Arquivo</th>
                  <th>Data de Geração</th>
                  <th>Tamanho</th>
                  <th style={{ textAlign: 'right' }}>Download</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((file, idx) => (
                  <tr key={idx}>
                    <td>
                      <div className="file-name">
                        <div className={`file-icon ${getFileIconClass(file.filename)}`}>
                          {getFileIcon(file.filename)}
                        </div>
                        {file.filename}
                      </div>
                    </td>
                    <td style={{ color: 'var(--gray-500)' }}>
                      {new Date(file.createdAt).toLocaleString('pt-BR')}
                    </td>
                    <td style={{ color: 'var(--gray-500)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                      {formatSize(file.size)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <a
                        href={`${BACKEND}${file.url}`}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary btn-sm"
                        style={{ textDecoration: 'none' }}
                      >
                        <Download size={13} /> Baixar
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
