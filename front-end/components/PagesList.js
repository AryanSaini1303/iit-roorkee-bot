import { useState } from 'react';
import styles from './PagesList.module.css';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL;

export default function PagesList({ idx, pagesData, func, setClickIndex }) {
  const [visible, setVisible] = useState(true);
  const [downloading, setDownloading] = useState(null); // pdf name
  const [downloadError, setDownloadError] = useState(false);

  const downloadPdf = async (e, name) => {
    e.stopPropagation();
    setDownloading(name);
    setDownloadError(false);
    try {
      const res = await fetch(
        `${BACKEND_URL}/getViewUrl?filename=${encodeURIComponent(`${name}.pdf`)}&download=true`,
      );
      if (!res.ok) throw new Error(`Failed to fetch download URL: ${res.status}`);
      window.location.assign((await res.json()).viewUrl);
    } catch (err) {
      console.error(err);
      setDownloadError(true);
    } finally {
      setDownloading(null);
    }
  };

  if (!pagesData || !pagesData[idx] || !visible) return null;
  // console.log(pagesData[idx]);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Referenced Pages</h3>
        {pagesData.length - 1 !== idx && (
          <em
            onClick={(e) => {
              setVisible(false);
              e.stopPropagation();
              setClickIndex(-1);
            }}
            className={styles.hideBtn}
            title="Hide references"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              width="1.25em"
              height="1.25em"
            >
              <path
                fill="currentColor"
                d="m12.81 4.36-1.77 1.78a4 4 0 0 0-4.9 4.9l-2.76 2.75C2.06 12.79.96 11.49.2 10a11 11 0 0 1 12.6-5.64zm3.8 1.85c1.33 1 2.43 2.3 3.2 3.79a11 11 0 0 1-12.62 5.64l1.77-1.78a4 4 0 0 0 4.9-4.9l2.76-2.75zm-.25-3.99l1.42 1.42L3.64 17.78l-1.42-1.42z"
              ></path>
            </svg>
          </em>
        )}
      </div>

      <ol className={styles.list}>
        {Object.keys(pagesData[idx]).map((pdf, index) => (
          <li key={index} className={styles.listItem}>
            <button
              className={styles.downloadBtn}
              onClick={(e) => downloadPdf(e, pdf)}
              disabled={downloading === pdf}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="1em"
                height="1em"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
              </svg>
              {downloading === pdf ? 'Preparing…' : 'Download PDF'}
            </button>
            <span className={styles.pdfName}>{pdf}</span>
            <ul className={styles.pageList}>
              {pagesData[idx][pdf].map((pageNum, i) => (
                <li
                  key={i}
                  className={styles.pageBadge}
                  onClick={() =>
                    func({
                      name: pdf,
                      pageNum: pagesData[idx][pdf][i],
                      index: idx,
                    })
                  }
                >
                  {pageNum}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {downloadError && (
        <p className={styles.downloadError}>
          Couldn&apos;t start the download. Please try again.
        </p>
      )}
    </div>
  );
}
