import React, {
  useMemo,
  forwardRef,
  useImperativeHandle,
  useRef,
  useEffect,
  useState,
} from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import Quill from 'quill';
import imageCompression from 'browser-image-compression';
import toast from 'react-hot-toast';

if (typeof window !== 'undefined' && !window.Quill) {
  window.Quill = Quill;
}

interface BlogEditorProps {
  title: string;
  content: string;
  excerpt: string;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onExcerptChange: (excerpt: string) => void;
}

const BlogEditor = forwardRef(({
  title,
  content,
  excerpt,
  onTitleChange,
  onContentChange,
  onExcerptChange,
}: BlogEditorProps, ref) => {
  const quillRef = useRef<ReactQuill>(null);
  const [isReady, setIsReady] = useState(false);

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  useImperativeHandle(ref, () => ({
    getEditor: () => quillRef.current?.getEditor(),
  }));

  useEffect(() => {
    import('quill-image-resize-module-react').then((module) => {
      const ImageResize = module.default;
      Quill.register('modules/imageResize', ImageResize);
      setIsReady(true);
    });
  }, []);

  const imageHandler = () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();

    input.onchange = async () => {
      const file = input.files?.[0];
      if (file) {
        try {
          toast.loading('Uploading image...');
          const compressedFile = await imageCompression(file, {
            maxSizeMB: 1,
            maxWidthOrHeight: 1024,
            useWebWorker: true,
            initialQuality: 0.8,
          });

          const formData = new FormData();
          formData.append('file', compressedFile);
          formData.append('upload_preset', uploadPreset);
          formData.append('cloud_name', cloudName);

          const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
            method: 'POST',
            body: formData,
          });

          const result = await res.json();
          if (result.secure_url && quillRef.current) {
            const editor = quillRef.current.getEditor();
            const range = editor.getSelection();
            editor.insertEmbed(range?.index ?? 0, 'image', result.secure_url, 'user');
            editor.formatLine(range?.index ?? 0, 1, { align: 'center' });
            toast.dismiss();
            toast.success('Image uploaded!');

          } else {
            throw new Error('Upload failed');
          }
        } catch (error) {
          toast.dismiss();
          toast.error('Image upload failed.');
        }
      }
    };
  };

  const modules = useMemo(() => ({
    toolbar: {
      container: [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'blockquote'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ align: [] }],
        ['link', 'image'],
      ],
      handlers: {
        image: imageHandler,
      },
    },
    imageResize: {
      modules: ['Resize', 'DisplaySize', 'Toolbar'],
    },
  }), []);

  const formats = [
    'header', 'bold', 'italic', 'blockquote',
    'list', 'bullet', 'align',
    'link', 'image',
  ];

  return (
    <div className="relative mx-auto rounded-[24px] bg-white p-[1.25rem] shadow-custom-mission-vision sm:p-[2.5rem]">
      <div className="mb-[1rem]">
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Title"
          aria-label="Blog title"
          className="w-full border-b-2 border-transparent bg-transparent pb-[0.25rem] font-playfair text-[1.75rem] font-bold leading-tight text-[#1f1f1f] outline-none placeholder:text-[#9a948c] focus-visible:border-primary-background sm:text-[2.25rem]"
        />
      </div>

      <div className="mb-[2rem]">
        <input
          type="text"
          value={excerpt}
          onChange={(e) => onExcerptChange(e.target.value)}
          placeholder="Short summary, shown under the title"
          aria-label="Blog summary"
          className="w-full border-b-2 border-transparent bg-transparent pb-[0.25rem] font-playfair text-[1.0625rem] leading-relaxed text-[#4a4a4a] outline-none placeholder:text-[#8a847c] focus-visible:border-primary-background sm:text-[1.1875rem]"
        />
      </div>

      {isReady && (
        <ReactQuill
          ref={quillRef}
          value={content}
          onChange={onContentChange}
          modules={modules}
          formats={formats}
          className="[&_.ql-container]:border-0 [&_.ql-container]:font-playfair [&_.ql-container]:text-[1.125rem] [&_.ql-editor]:min-h-[400px] [&_.ql-editor]:px-0 [&_.ql-editor]:leading-[1.9] [&_.ql-editor.ql-blank]:before:left-0 [&_.ql-editor.ql-blank]:before:content-[attr(data-placeholder)] [&_.ql-editor.ql-blank]:before:font-normal [&_.ql-editor.ql-blank]:before:not-italic [&_.ql-editor.ql-blank]:before:text-[#8a847c] [&_.ql-toolbar]:sticky [&_.ql-toolbar]:top-[8.5rem] [&_.ql-toolbar]:z-10 [&_.ql-toolbar]:rounded-full [&_.ql-toolbar]:border-0 [&_.ql-toolbar]:bg-cream [&_.ql-toolbar]:px-[1rem] [&_.ql-toolbar]:font-inter lg:[&_.ql-toolbar]:top-[5.5rem]"
          placeholder="Write your story..."
        />
      )}
    </div>
  );
});

BlogEditor.displayName = 'BlogEditor';
export default BlogEditor;