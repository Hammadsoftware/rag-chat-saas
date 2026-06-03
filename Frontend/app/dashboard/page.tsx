"use client";
import React, { useState, ChangeEvent } from "react";
import axios from "axios";
import { FaTimes } from "react-icons/fa";
import { AiOutlineCloudUpload } from "react-icons/ai";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import NavBar from "@/components/NavBar";

export default function FileUploadPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploaded, setUploaded] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setProgress(0);
    setUploaded(false);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      await axios.post("http://0.0.0.0:8000/upload/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (event) => {
          const percent = Math.round((event.loaded * 100) / event.total);
          setProgress(percent);
        },
      });

      setUploaded(true);

      // Redirect to Chat UI after upload success
      router.push("/chat-ui");
    } catch (error) {
      console.error("Upload failed:", error);
    }
  };

  if (!isLoaded) return <div>Loading...</div>;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <NavBar />
        <p className="text-gray-700 text-lg">
          You must sign in to upload files.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <NavBar />
      <div className="bg-white shadow-lg rounded-xl w-[400px] p-6 relative">
        {/* Close button */}
        <button className="absolute top-3 right-3 text-gray-500 hover:text-black">
          <FaTimes />
        </button>

        {/* Upload box */}
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
          {!file ? (
            <label className="cursor-pointer flex flex-col items-center">
              <AiOutlineCloudUpload size={40} className="text-gray-500 mb-2" />
              <span className="text-gray-600 font-medium">Click to upload</span>
              <span className="text-gray-400 text-sm">or drag and drop</span>
              <span className="text-gray-400 text-xs mt-1">PDF (up to 16MB)</span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          ) : (
            <div>
              <div className="flex items-center justify-center bg-gray-50 rounded-md py-2 px-4 mb-4 border">
                <span className="text-gray-600">{file.name}</span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 h-2 rounded-full mb-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>

              <p className="text-sm text-gray-500 text-center">
                {uploaded ? "✅ File uploaded successfully" : `${progress}%`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
