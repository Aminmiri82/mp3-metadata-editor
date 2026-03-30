import { useDropzone } from 'react-dropzone';

type DropzonePanelProps = {
  disabled: boolean;
  onDropFiles: (files: File[]) => void;
};

export function DropzonePanel({ disabled, onDropFiles }: DropzonePanelProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'audio/mpeg': ['.mp3']
    },
    disabled,
    noKeyboard: false,
    onDrop: (acceptedFiles, fileRejections) => {
      onDropFiles([
        ...acceptedFiles,
        ...fileRejections.map((rejection) => rejection.file)
      ]);
    }
  });

  return (
    <section
      {...getRootProps()}
      className={`rounded-[2rem] border border-dashed p-8 text-center transition ${
        isDragActive
          ? 'border-[color:var(--color-forest)] bg-[rgba(47,95,74,0.08)]'
          : 'border-[color:var(--color-stroke)] bg-white/60'
      } ${disabled ? 'opacity-60' : 'cursor-pointer'}`}
    >
      <input {...getInputProps()} />
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--color-clay)]">
        Intake
      </p>
      <h2 className="mt-3 text-3xl font-semibold text-[color:var(--color-ink)]">
        Drag in a whole album
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-slate-600">
        Drop MP3 files here or click to browse. Existing tags are read first, then you can edit every
        track in one session before exporting a zip.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs uppercase tracking-[0.18em] text-slate-500">
        <span>MP3 only</span>
        <span>•</span>
        <span>Batch append supported</span>
        <span>•</span>
        <span>Safari-safe zip export</span>
      </div>
    </section>
  );
}
