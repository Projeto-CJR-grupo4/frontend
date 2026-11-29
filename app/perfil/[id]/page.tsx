'use client';

import { useEffect, useState } from "react";
import Image from "next/image"
import { useParams } from "next/navigation";
import { ChevronLeft, Plus, Star } from "lucide-react"
import Navbar from "@/components/Navbar";
import { userViewer } from "@/hooks/userViewer";
import { getProducts, getStores, getStoreReviews, getProductReviews, Store, Product, StoreReview, ProductReview, User } from "@/lib/profile";
import ReviewsCarousel from "@/components/ReviewCarousel";
import ModalEditarPerfil from "@/components/ModalEditarPerfil";
import ModalConfirmarDelete from "@/components/ModalConfirmarDelete";
import ModalLoja from "@/components/loja/ModalLoja";
import { apiClient } from "@/lib/axios";
import toast from "react-hot-toast";
import ModalAlterarSenha from "@/components/ModalAlterarSenha";
import Link from "next/link";

type Categoria = {
    id: number;
    name: string;
};

const LIMITE_PRODUTOS = 10;

export default function Perfil() {
    const { id } = useParams<{ id: string }>();
    const { viewer } = userViewer();

    const [profile, setProfile] = useState<User | null>(null);
    const [error, setError] = useState('');
    const [stores, setStores] = useState<Store[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [storeReviews, setStoreReviews] = useState<StoreReview[]>([]);
    const [productReviews, setProductReviews] = useState<ProductReview[]>([]);

    type ModalAberto = 'nenhum' | 'editar' | 'senha' | 'deletar' | 'loja';
    const [modal, setModal] = useState<ModalAberto>('nenhum');
    const [categorias, setCategorias] = useState<Categoria[]>([]);

    useEffect(() => {

        fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/${id}/public`)
            .then((res) => {
                if (!res.ok) throw new Error(`Erro ${res.status}`);
                return res.json();
            })
            .then(setProfile)
            .catch((e) => setError(e.message));
    }, [id]);

    useEffect(() => {
        if (!profile) return;

        Promise.allSettled([
            getStores(profile.id),
            getProducts(profile.id),
            getStoreReviews(profile.id),
            getProductReviews(profile.id),
        ])
            .then(([s, p, sr, pr]) => {
                if (s.status === 'fulfilled') setStores(s.value); else console.error(s.reason);
                if (p.status === 'fulfilled') setProducts(p.value); else console.error(p.reason);
                if (sr.status === 'fulfilled') setStoreReviews(sr.value); else console.error(sr.reason);
                if (pr.status === 'fulfilled') setProductReviews(pr.value); else console.error(pr.reason);
            });
    }, [profile]);
    useEffect(() => {
        if (modal !== 'loja') return;

        apiClient.get<Categoria[]>("/categorias")
            .then((res) => setCategorias(res.data))
            .catch((error) => console.error("Erro ao buscar categorias:", error));
    }, [modal]);
    if (error) return <p>{error}</p>;
    if (!profile) return <p>Carregando...</p>;

    const ehDono = viewer !== null && viewer.id === profile.id;
    const profileId = profile.id;
    async function aoSalvarLoja() {
        setModal('nenhum');

        toast.success("Loja cadastrada com sucesso!");

        try {
            const lojasAtualizadas = await getStores(profileId);
            setStores(lojasAtualizadas);
        } catch (error) {
            console.error("Erro ao atualizar lojas:", error);
            toast.error("Loja criada, mas não foi possível atualizar a lista.");
        }
    }

    const url = profile.profile_picture_url;
    const avatar = url && (url.startsWith('http') || url.startsWith('/'))
        ? url
        : '/default-avatar.png';

    return (
        <main className="bg-[#F6F3E4]">
            <Navbar />
            <div className="relative bg-[#000000] h-[310px]">
                <a href="/" className="absolute left-20 top-[185px] cursor-pointer text-white transition hover:opacity-70 active:scale-95">
                    <ChevronLeft size={100} />
                </a>
            </div>
            <div className="relative z-10 h-[230px] w-[230px] bg-white mt-[-170px] ml-[180px] rounded-full">
                <img
                    src={avatar}
                    alt="foto de perfil"
                    className="h-full w-full rounded-full object-cover"
                />
            </div>
            <h1 className="text-[#000000] text-5xl ml-[180px] mt-4 font-bold">{profile.name}</h1>

            <h2 className="text-gray-400 text-2xl ml-[180px] mt-3" >@ {profile.username}</h2>

            <div className="ml-[180px] mt-3 flex items-center gap-2">
                <Image src="/images/email-icon.svg" alt="" width={24} height={24} />
                <h3 className="text-2xl text-gray-400">{profile.email}</h3>
            </div>

            <div className="mt-[-190px] flex h-[46px] justify-end px-30">
                {ehDono && (
                    <button
                        type="submit"
                        onClick={() => setModal('editar')}
                        className="bg-[#6A38F3] h-[46px] w-[324px] rounded-4xl shadow-md shadow-gray-500 hover:bg-purple-700 cursor-pointer">
                        <p className="text-white text-xl">Editar Perfil</p>
                    </button>
                )}
            </div>

            <section className="px-5 py-48">
                <div className="mb-8 flex items-center justify-between">
                    <h2 className="ml-24 text-[#000000] text-3xl font-semibold">Produtos</h2>
                    <a href="/produtos" className="mr-30 text-sm font-bold text-[#6A38F3] hover:underline">
                        ver mais
                    </a>
                </div>

                <div className="flex gap-6 ml-25 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {products.length === 0 && (
                        <p className="text-gray-600">Nenhum produto cadastrado.</p>
                    )}
                    {products.slice(0, LIMITE_PRODUTOS).map((p) => {
                        const disponivel = p.stock > 0;
                        return (
                            <Link
                                key={p.id}
                                href={`/produtos/${p.id}`}
                                className="relative block w-[182px] shrink-0 snap-start rounded-[2rem] bg-white p-4 pt-3 cursor-pointer"
                            >
                                <div className="flex h-[160px] items-center justify-center">
                                    <img
                                        src={p.images[0]?.image_url ?? "/images/placeholder.svg"}
                                        alt={p.name}
                                        className="h-full w-full object-contain scale-110" />
                                </div>

                                {p.store.logo_url && (
                                    <div className="absolute right-2 top-3 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[#FDF1EC]">
                                        <img
                                            src={p.store.logo_url}
                                            alt={p.store.name}
                                            className="h-full w-full object-contain scale-125"
                                        />
                                    </div>
                                )}

                                <h3 className="mt-6 text-xl text-[#000000] font-semibold">{p.name}</h3>
                                <p className="text-xl text-[#000000] font-semibold">
                                    {Number(p.price).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                                </p>
                                <span
                                    className={`text-xs font-semibold uppercase ${disponivel ? "text-lime-500" : "text-red-500"
                                        }`}
                                >
                                    {disponivel ? "Disponível" : "Indisponível"}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </section>

            <section className="px-5 mt-[-145px]">
                <div className=" mb-100 flex min-h-10 items-center justify-between">
                    <h2 className="ml-24 text-[#000000] text-3xl font-semibold">Lojas</h2>

                    {ehDono && (
                        <button
                            type="button"
                            aria-label="Adicionar loja"
                            onClick={() => setModal('loja')}
                            className="mr-30 flex h-10 w-10 items-center justify-center cursor-pointer rounded-full bg-[#6C3CF5] text-white transition hover:brightness-110 active:scale-95"
                        >
                            <Plus size={30} strokeWidth={2.5} />

                        </button>
                    )}
                </div>

                <div className="mt-[-370px] ml-24 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {stores.length === 0 && (
                        <p className="text-gray-600">Nenhuma loja cadastrada.</p>
                    )}
                    {stores.map((loja) => (
                        <article
                            key={loja.id}
                            className="flex w-[480px] h-38 shrink-0 snap-start items-center justify-between rounded-3xl bg-white p-6"
                        >
                            <div>
                                <h3 className="ml-3 font-sans text-4xl text-[#000000] font-light leading-tight">{loja.name}</h3>
                                <p className="ml-3 font-sans text-3xl text-[#6C3BFF] font-semibold">{loja.category.name}</p>
                            </div>

                            <Link
                                href={`/lojas/${loja.id}`}
                                aria-label={`Ver loja ${loja.name}`}
                                className="mr-5 shrink-0 cursor-pointer rounded-full transition hover:opacity-80 active:scale-95"
                            >
                                {loja.logo_url ? (
                                    <img
                                        src={loja.logo_url}
                                        alt={loja.name}
                                        width={90}
                                        height={90}
                                        className="h-[90px] w-[90px] rounded-full object-contain scale-125"
                                    />
                                ) : (
                                    <div className="flex h-[90px] w-[90px] items-center justify-center rounded-full bg-[#EDEDED] text-4xl font-semibold text-[#6C3BFF]">
                                        {loja.name.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </Link>
                        </article>
                    ))}
                </div>
            </section>

            <div className="pb-20">
                <ReviewsCarousel
                    title="Avaliações de lojas"
                    type="loja"
                    avatar={avatar}
                    userName={profile.name}
                    prefix="avaliou a loja"
                    emptyText="Ainda não há avaliações de lojas."
                    items={storeReviews.map((r) => ({
                        id: r.id,
                        rating: r.rating,
                        comment: r.comment,
                        targetName: r.store.name,
                    }))}
                />

                <ReviewsCarousel
                    title="Avaliações de produtos"
                    type="produto"
                    avatar={avatar}
                    userName={profile.name}
                    prefix="avaliou o produto"
                    emptyText="Ainda não há avaliações de produtos."
                    items={productReviews.map((r) => ({
                        id: r.id,
                        rating: r.rating,
                        comment: r.comment,
                        targetName: r.product.name,
                        subtitle: `da ${r.product.store.name}`,
                    }))}
                />
            </div>

            {ehDono && modal === 'editar' && (
                <ModalEditarPerfil
                    profile={profile}
                    avatar={avatar}
                    onClose={() => setModal('nenhum')}
                    onSaved={(atualizado) => setProfile((p) => (p ? { ...p, ...atualizado } : p))}
                    onOpenPassword={() => setModal('senha')}
                    onOpenDelete={() => setModal('deletar')}
                />
            )}

            {ehDono && modal === 'deletar' && (
                <ModalConfirmarDelete
                    onBack={() => setModal('editar')}
                    onClose={() => setModal('nenhum')}
                />
            )}
            {ehDono && modal === 'loja' && (
                <ModalLoja
                    onClose={() => setModal('nenhum')}
                    onSaved={aoSalvarLoja}
                    categorias={categorias}
                />
            )}
            {ehDono && modal === 'senha' && (
                <ModalAlterarSenha
                    onBack={() => setModal('editar')}
                    onClose={() => setModal('nenhum')}
                />
            )}

        </main>
    )
}