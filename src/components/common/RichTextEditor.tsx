import { useMemo } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { cx } from "utils";

interface RichTextEditorProps {
  label?: string;
  error?: string;
  required?: boolean;
  hint?: string;
  placeholder?: string;
  value: string;
  onChange: (html: string) => void;
}

const toolbarModules = {
  toolbar: [
    ["bold", "italic", "underline", "strike"],
    ["link", "blockquote"],
    [{ align: [] }],
    [{ list: "ordered" }, { list: "bullet" }],
    ["image"],
    ["clean"],
  ],
};

const RichTextEditor = ({
  label,
  error,
  required,
  hint,
  placeholder,
  value,
  onChange,
}: RichTextEditorProps) => {
  const modules = useMemo(() => toolbarModules, []);

  return (
    <div>
      {label && (
        <label className="field-label">
          {label}
          {required && <span className="text-danger-600 ml-0.5">*</span>}
        </label>
      )}
      <div className={cx("rich-text-editor", error && "has-error")}>
        <ReactQuill
          theme="snow"
          defaultValue={value}
          onChange={onChange}
          modules={modules}
          placeholder={placeholder}
        />
      </div>
      {error && <p className="field-error">{error}</p>}
      {!error && hint && <p className="field-hint">{hint}</p>}
    </div>
  );
};

export default RichTextEditor;
