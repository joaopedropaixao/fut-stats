import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { shareAward } from './share-award';

function download(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

type ShareImageButtonProps = {
  label: string;
  text: string;
  fileName: string;
  /** A imagem 1080 x 1350 (gerada só na hora, em outro pedaço de JS). */
  render: () => Promise<Blob>;
};

export function ShareImageButton({ label, text, fileName, render }: ShareImageButtonProps) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const share = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await shareAward(
        text,
        async () => new File([await render()], fileName, { type: 'image/png' }),
        { nav: navigator, download },
      );
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex flex-col gap-2">
      <Button label={label} block loading={busy} onClick={() => void share()} />
      {failed && (
        <p role="alert" className="text-center text-sm text-text-muted">
          Não deu para gerar a imagem. Tente de novo.
        </p>
      )}
    </div>
  );
}
