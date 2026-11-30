import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/** Ловит ошибки рендера, чтобы вместо белого экрана было понятное сообщение. */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('UI error:', error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div style={{ padding: 48, fontFamily: 'Inter, Arial, sans-serif' }}>
        <h2 style={{ marginBottom: 8 }}>Что-то пошло не так</h2>
        <p style={{ color: '#8c8c8c', marginBottom: 16 }}>
          Интерфейс столкнулся с непредвиденной ошибкой.
        </p>
        <button type="button" onClick={() => window.location.reload()}>
          Обновить страницу
        </button>
      </div>
    );
  }
}
