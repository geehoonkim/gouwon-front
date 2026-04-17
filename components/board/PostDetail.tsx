"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { usePostDetail } from "@/hooks/queries/usePostDetail";
import { useUpdatePost } from "@/hooks/mutations/useUpdatePost";
import { useDeletePost } from "@/hooks/mutations/useDeletePost";
import { useUpdateComment } from "@/hooks/mutations/useUpdateComment";
import { useDeleteComment } from "@/hooks/mutations/useDeleteComment";
import CommentForm from "@/components/board/CommentForm";

type BoardCode = "NOTICE" | "FREE";

function CommentItem({
  comment,
  postId,
  canManage,
}: {
  comment: any;
  postId: number;
  canManage: boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(comment.content);
  const [message, setMessage] = useState("");
  const updateComment = useUpdateComment(postId, comment.id);
  const deleteComment = useDeleteComment(postId, comment.id);

  const handleUpdate = async () => {
    setMessage("");

    try {
      await updateComment.mutateAsync({ content });
      setMessage("댓글 수정 완료");
      setIsEditing(false);
    } catch (error: any) {
      setMessage(error.message || "댓글 수정 실패");
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm("댓글을 삭제할까요?");
    if (!confirmed) return;

    setMessage("");

    try {
      await deleteComment.mutateAsync();
    } catch (error: any) {
      setMessage(error.message || "댓글 삭제 실패");
    }
  };

  return (
    <div
      style={{
        borderBottom: "1px solid #ddd",
        padding: "10px 0",
      }}
    >
      <p style={{ fontWeight: 600 }}>
        {comment.author?.profile?.nickname || comment.author?.loginId}
      </p>

      {isEditing ? (
        <div style={{ display: "grid", gap: "8px", marginTop: "8px" }}>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            style={{
              padding: "10px",
              border: "1px solid #ccc",
              borderRadius: "8px",
            }}
          />
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="button" onClick={handleUpdate}>
              저장
            </button>
            <button type="button" onClick={() => setIsEditing(false)}>
              취소
            </button>
          </div>
        </div>
      ) : (
        <p>{comment.content}</p>
      )}

      {canManage && !isEditing && (
        <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
          <button type="button" onClick={() => setIsEditing(true)}>
            댓글 수정
          </button>
          <button type="button" onClick={handleDelete}>
            댓글 삭제
          </button>
        </div>
      )}

      {message && <p style={{ color: "#666" }}>{message}</p>}
    </div>
  );
}

export default function PostDetail({
  postId,
  boardCode,
  emptyMessage,
}: {
  postId: number;
  boardCode: BoardCode;
  emptyMessage: string;
}) {
  const router = useRouter();
  const { currentUser } = useAuthStore();
  const { data, isLoading } = usePostDetail(postId);
  const updatePost = useUpdatePost(postId);
  const deletePost = useDeletePost(postId, boardCode);

  const [isEditingPost, setIsEditingPost] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");

  const post = data as any;
  const authorLoginId = post?.author?.loginId;
  const isAdmin = currentUser?.role === "ADMIN";
  const isAuthor = currentUser?.loginId === authorLoginId;
  const canManagePost = useMemo(() => {
    if (!currentUser || !post) return false;
    if (isAdmin) return true;
    if (boardCode === "NOTICE") return false;
    return isAuthor;
  }, [currentUser, post, isAdmin, boardCode, isAuthor]);

  const handleStartEdit = () => {
    setTitle(post.title);
    setContent(post.content);
    setMessage("");
    setIsEditingPost(true);
  };

  const handleUpdatePost = async () => {
    setMessage("");

    try {
      await updatePost.mutateAsync({ title, content });
      setMessage("게시글 수정 완료");
      setIsEditingPost(false);
    } catch (error: any) {
      setMessage(error.message || "게시글 수정 실패");
    }
  };

  const handleDeletePost = async () => {
    const confirmed = window.confirm("게시글을 삭제할까요?");
    if (!confirmed) return;

    setMessage("");

    try {
      await deletePost.mutateAsync();
      router.replace(boardCode === "NOTICE" ? "/notices" : "/insight");
    } catch (error: any) {
      setMessage(error.message || "게시글 삭제 실패");
    }
  };

  if (!postId || isNaN(postId)) return <p>잘못된 접근</p>;
  if (isLoading) return <p>로딩중...</p>;
  if (!post) return <p>{emptyMessage}</p>;

  return (
    <div style={{ padding: "24px" }}>
      {isEditingPost ? (
        <div style={{ display: "grid", gap: "12px" }}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{
              padding: "12px",
              border: "1px solid #ccc",
              borderRadius: "8px",
            }}
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            style={{
              padding: "12px",
              border: "1px solid #ccc",
              borderRadius: "8px",
            }}
          />
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="button" onClick={handleUpdatePost}>
              게시글 저장
            </button>
            <button type="button" onClick={() => setIsEditingPost(false)}>
              취소
            </button>
          </div>
        </div>
      ) : (
        <>
          <h1>{post.title}</h1>

          <p>
            {post.author?.profile?.nickname || post.author?.loginId}
          </p>

          <div style={{ marginTop: "20px" }}>{post.content}</div>
        </>
      )}

      {canManagePost && !isEditingPost && (
        <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
          <button type="button" onClick={handleStartEdit}>
            게시글 수정
          </button>
          <button type="button" onClick={handleDeletePost}>
            게시글 삭제
          </button>
        </div>
      )}

      {message && <p style={{ color: "#666", marginTop: "8px" }}>{message}</p>}

      <h2 style={{ marginTop: "40px" }}>댓글</h2>

      {post.comments?.map((comment: any) => {
        const canManageComment =
          isAdmin || currentUser?.loginId === comment.author?.loginId;

        return (
          <CommentItem
            key={comment.id}
            comment={comment}
            postId={postId}
            canManage={!!canManageComment}
          />
        );
      })}

      <CommentForm postId={postId} />
    </div>
  );
}
