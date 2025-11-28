import React from 'react';
import styles from './Header.module.css';

interface HeaderProps {
  brandName?: string;
}

export const Header: React.FC<HeaderProps> = ({ brandName = "let’s hang" }) => {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>{brandName}</div>
    </header>
  );
};

