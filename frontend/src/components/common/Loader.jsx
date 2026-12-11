const Loader = ({ fullPage = false, text = 'Loading...' }) => {
  if (fullPage) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gold/30 border-t-maroon" />
        <p className="text-sm font-medium text-ink-muted">{text}</p>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center py-8">
      <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-gold/30 border-t-maroon" />
    </div>
  );
};

export default Loader;
