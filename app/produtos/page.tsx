"use client";

import { Suspense, useState } from "react";
import Navbar from "@/components/Navbar";
import CategoriasFeed from "@/components/CategoriasFeed";
import BarraPesquisa from "@/components/BarraPesquisa";
import ProdutosFeed from "@/components/ProdutosFeed";

export default function ProdutosPage() {
    const [pesquisa, setPesquisa] = useState("");

    return (
        <main className="min-h-screen bg-[#F6F3E4] pb-24">
            <Suspense fallback={<div className="min-h-23 bg-black" />}>
                <Navbar />
            </Suspense>

            <section className="bg-black pb-16">
                <div className="mx-auto max-w-360 px-6 pt-10 lg:px-18">
                    <h1 className="text-4xl font-medium text-white">
                        Categorias
                    </h1>

                    <div className="mt-8 flex gap-12 overflow-x-auto pb-2">
                        <CategoriasFeed />
                    </div>
                </div>
            </section>

            <BarraPesquisa pesquisa={pesquisa} setPesquisa={setPesquisa} />

            <ProdutosFeed pesquisa={pesquisa} />
        </main>
    );
}