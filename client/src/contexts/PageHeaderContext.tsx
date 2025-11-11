import { createContext, useContext, useState, ReactNode } from 'react';

interface PageHeaderContextType {
  pageTitle: string;
  pageSubtitle: string;
  pageControls: ReactNode;
  setPageHeader: (title: string, subtitle: string, controls?: ReactNode) => void;
  clearPageHeader: () => void;
}

const PageHeaderContext = createContext<PageHeaderContextType | undefined>(undefined);

export function PageHeaderProvider({ children }: { children: ReactNode }) {
  const [pageTitle, setPageTitle] = useState('FinanceIA');
  const [pageSubtitle, setPageSubtitle] = useState('Análise Financeira Inteligente');
  const [pageControls, setPageControls] = useState<ReactNode>(null);

  const setPageHeader = (title: string, subtitle: string, controls?: ReactNode) => {
    setPageTitle(title);
    setPageSubtitle(subtitle);
    setPageControls(controls || null);
  };

  const clearPageHeader = () => {
    setPageTitle('FinanceIA');
    setPageSubtitle('Análise Financeira Inteligente');
    setPageControls(null);
  };

  return (
    <PageHeaderContext.Provider
      value={{ pageTitle, pageSubtitle, pageControls, setPageHeader, clearPageHeader }}
    >
      {children}
    </PageHeaderContext.Provider>
  );
}

export function usePageHeader() {
  const context = useContext(PageHeaderContext);
  if (!context) {
    throw new Error('usePageHeader must be used within PageHeaderProvider');
  }
  return context;
}
