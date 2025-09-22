import css from "./NoteList.module.css";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchNotes, deleteNotes } from "../../services/noteService";
import type { Note } from "../../types/note";
import Loader from "../../Loader/Loader";
import ErrorMessage from "../../ErrorMessage/ErrorMessage";
import { useEffect, useState } from "react";

interface NoteListProps {
  page: number;
  perPage: number;
  search?: string;
  onTotalPagesChange: (total: number) => void;
}

export default function NoteList({
  page,
  perPage,
  search,
  onTotalPagesChange,
}: NoteListProps) {
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data, isLoading, isError, isSuccess } = useQuery({
    queryKey: ["notes", page, perPage, search],
    queryFn: () => fetchNotes({ page, perPage, search }),
  });

  const mutation = useMutation({
    mutationFn: (id: string) => deleteNotes(id),
    onMutate: (id: string) => setDeletingId(id),
    onSettled: () => setDeletingId(null),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  useEffect(() => {
    if (data?.totalPages) {
      onTotalPagesChange(data.totalPages);
    }
  }, [data?.totalPages, onTotalPagesChange]);

  return (
    <>
      {isLoading && <Loader />}
      {isError && <ErrorMessage />}

      {isSuccess && (
        <ul className={css.list}>
          {data.notes.map((note: Note) => (
            <li key={note.id} className={css.listItem}>
              <h2 className={css.title}>{note.title}</h2>
              <p className={css.content}>{note.content}</p>
              <div className={css.footer}>
                <span className={css.tag}>{note.tag}</span>
                <button
                  className={css.button}
                  onClick={() => mutation.mutate(note.id)}
                  disabled={deletingId === note.id}
                >
                  {deletingId === note.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
