"use client";
import SecaoProdutos from "@/components/SecaoProdutos";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/axios";

const LIMITE_POR_SECAO = 10;

type Produto = {
    id: number;
    name: string;
    price: string;
    stock: number;

    images: {
        image_url: string;
        order: number;
    }[];

    store: {
        name: string;
        logo_url: string | null;
    };

    category: {
        id: number;
        name: string;
    };
};

type ProdutosFeedProps = {
    pesquisa: string;
};

function normalizar(texto: string) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

export default function ProdutosFeed({ pesquisa }: ProdutosFeedProps) {
    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(false);

    useEffect(() => {
        async function buscarProdutos() {
            try {
                const resposta = await apiClient.get<Produto[]>("/produtos");
                setProdutos(resposta.data);
            } catch (erro) {
                console.error("Erro ao buscar produtos:", erro);
                setErro(true);
            } finally {
                setCarregando(false);
            }
        }

        buscarProdutos();
    }, []);

    const termo = normalizar(pesquisa.trim());

    const produtosFiltrados = produtos.filter((produto) =>
        normalizar(produto.name).includes(termo) ||
        normalizar(produto.store.name).includes(termo) ||
        normalizar(produto.category.name).includes(termo)
    );

    const idsCategorias = [
        ...new Set(produtosFiltrados.map((produto) => produto.category.id))
    ];

    if (carregando) {
        return (
            <p className="mx-auto max-w-360 px-6 pt-16 text-black lg:px-18">
                Carregando produtos...
            </p>
        );
    }

    if (erro) {
        return (
            <p className="mx-auto max-w-360 px-6 pt-16 text-red-600 lg:px-18">
                Não foi possível carregar os produtos.
            </p>
        );
    }

    return (
        <>
            {produtosFiltrados.length === 0 && (
                <p className="mx-auto max-w-360 px-6 pt-16 text-black lg:px-18">
                    {termo === ""
                        ? "Nenhum produto cadastrado."
                        : "Nenhum produto encontrado."}
                </p>
            )}

            {idsCategorias.map((idCategoria) => {
                const produtosDaCategoria = produtosFiltrados.filter(
                    (produto) => produto.category.id === idCategoria
                );

                const nomeCategoria = produtosDaCategoria[0].category.name;

                const produtosFormatados = produtosDaCategoria
                    .slice(0, LIMITE_POR_SECAO)
                    .map((produto) => ({
                        id: produto.id,
                        name: produto.name,
                        image_url: produto.images[0]?.image_url ?? null,
                        logo_url: produto.store.logo_url,
                        price: produto.price,
                        stock: produto.stock
                    }));

                return (
                    <SecaoProdutos
                        key={idCategoria}
                        categoriaId={idCategoria}
                        categoria={nomeCategoria}
                        produtos={produtosFormatados}
                    />
                );
            })}
        </>
    );
}