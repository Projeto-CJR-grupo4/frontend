"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import ProdutoCard from "@/components/ProdutoCard";
import Paginacao from "@/components/Paginacao";
import { apiClient } from "@/lib/axios";

const POR_PAGINA = 15;

type Produto = {
    id: number;
    category_id: number;
    name: string;
    price: string;
    stock: number;
    images: { image_url: string; order: number }[];
    store: { logo_url: string | null };
    category: { id: number; name: string };
};

function ConteudoVerMais() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const categoriaId = Number(id);

    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(false);

    useEffect(() => {
        let cancelado = false;

        apiClient
            .get<Produto[]>("/produtos")
            .then((resposta) => {
                if (!cancelado) setProdutos(resposta.data);
            })
            .catch((erro) => {
                if (!cancelado) {
                    console.error("Erro ao buscar produtos:", erro);
                    setErro(true);
                }
            })
            .finally(() => {
                if (!cancelado) setCarregando(false);
            });

        return () => {
            cancelado = true;
        };
    }, []);

    const daCategoria = produtos.filter((p) => p.category_id === categoriaId);

    const totalPaginas = Math.max(1, Math.ceil(daCategoria.length / POR_PAGINA));
    const paginaPedida = Number(searchParams.get("page")) || 1;
    const paginaAtual = Math.min(Math.max(paginaPedida, 1), totalPaginas);

    const daPagina = daCategoria.slice(
        (paginaAtual - 1) * POR_PAGINA,
        paginaAtual * POR_PAGINA
    );

    function mudarPagina(pagina: number) {
        router.replace(`${pathname}?page=${pagina}`, { scroll: false });
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    return (
        <section className="mx-auto max-w-360 px-6 pt-12 pb-24 lg:px-18">
            <h1 className="sr-only">
                Produtos em {daCategoria[0]?.category.name ?? "categoria"}
            </h1>

            {carregando ? (
                <p className="text-black">Carregando produtos...</p>
            ) : erro ? (
                <p className="text-red-600">Não foi possível carregar os produtos.</p>
            ) : daCategoria.length === 0 ? (
                <p className="text-black">Nenhum produto nesta categoria.</p>
            ) : (
                <>
                    <div className="grid grid-cols-[repeat(auto-fill,229px)] justify-center gap-6">
                        {daPagina.map((p) => (
                            <ProdutoCard
                                key={p.id}
                                id={p.id}
                                name={p.name}
                                image_url={p.images[0]?.image_url ?? null}
                                logo_url={p.store.logo_url}
                                price={p.price}
                                stock={p.stock}
                            />
                        ))}
                    </div>

                    <Paginacao
                        paginaAtual={paginaAtual}
                        totalPaginas={totalPaginas}
                        onMudar={mudarPagina}
                    />
                </>
            )}
        </section>
    );
}

export default function VerMaisPage() {
    return (
        <main className="min-h-screen bg-[#F6F3E4]">
            <Suspense fallback={<div className="min-h-23 bg-black" />}>
                <Navbar />
            </Suspense>
            <Suspense
                fallback={<p className="py-24 text-center text-black">Carregando...</p>}
            >
                <ConteudoVerMais />
            </Suspense>
        </main>
    );
}