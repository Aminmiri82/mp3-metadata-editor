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
      className={`relative overflow-hidden rounded p-8 text-center transition-all ${disabled ? 'opacity-50' : 'cursor-pointer'}`}
      style={{
        background: isDragActive ? '#0d1f2d' : '#141418',
        border: isDragActive
          ? '2px solid #7ab8d4'
          : '2px dashed #2a2a2e',
        boxShadow: isDragActive
          ? 'inset 0 2px 12px rgba(0,0,0,0.8), 0 0 20px rgba(122,184,212,0.15), 0 0 40px rgba(122,184,212,0.08)'
          : 'inset 0 2px 12px rgba(0,0,0,0.7)',
      }}
    >
      <input {...getInputProps()} />

      {/* Decorative sample-slot corner marks */}
      <span className="screw-tl" style={{ position: 'absolute' }} />
      <span className="screw-tr" style={{ position: 'absolute' }} />

      <p className="faceplate-label" style={{ color: isDragActive ? '#7ab8d4' : undefined }}>
        {isDragActive ? '>> Loading Sample <<' : 'Sample Bay · Intake'}
      </p>
      <h2
        className="mt-3 font-['DM_Sans'] text-3xl font-bold"
        style={{ color: isDragActive ? '#7ab8d4' : '#e8e4d8' }}
      >
        {isDragActive ? 'Drop to Load' : 'Drag in a whole album'}
      </h2>
      <p className="mx-auto mt-3 max-w-xl font-['Space_Mono'] text-xs leading-6 text-[#5a5850]">
        Drop MP3 files here or click to browse. Existing tags are read first, then you can edit every
        track in one session before exporting a zip.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-4 font-['Space_Mono'] text-[0.6rem] uppercase tracking-[0.2em] text-[#4a4840]">
        <span className="flex items-center gap-1.5"><span className="led led-dim" />MP3 only</span>
        <span className="flex items-center gap-1.5"><span className="led led-dim" />Batch append</span>
        <span className="flex items-center gap-1.5"><span className="led led-dim" />Safari-safe zip</span>
      </div>
    </section>
  );
}
