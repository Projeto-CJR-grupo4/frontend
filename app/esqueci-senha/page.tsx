"use client";
import { useState, type SubmitEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiClient } from "@/lib/axios";
import { mensagemDeErro } from "@/lib/loja";
import { CampoSenha } from "@/components/ModalAlterarSenha";

const campo = "h-10 w-full rounded-full bg-white px-4 text-lg text-black outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-[#6A38F3]";
const botao = "h-12 w-full cursor-pointer rounded-full bg-[#6A38F3] font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60";

export default function EsqueciSenha() {
    const router = useRouter();
    const [etapa, setEtapa] = useState<"email" | "codigo">("email");
    const [email, setEmail] = useState("");
    const [codigo, setCodigo] = useState("");
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmar, setConfirmar] = useState("");
    const [enviando, setEnviando] = useState(false);

    async function pedirCodigo(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setEnviando(true);
        try {
            await apiClient.post("/auth/forgot-password", { email: email.trim() });
            toast.success("Se o e-mail estiver cadastrado, você receberá um código.");
            setEtapa("codigo");
        } catch (erro) {
            toast.error(mensagemDeErro(erro, "Não foi possível enviar o código."));
        } finally {
            setEnviando(false);
        }
    }

    async function redefinirSenha(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        if (novaSenha !== confirmar) {
            toast.error("As senhas não coincidem.");
            return;
        }
        setEnviando(true);
        try {
            await apiClient.post("/auth/reset-password", {
                email: email.trim(),
                code: codigo.trim(),
                newPassword: novaSenha,
            });
            toast.success("Senha redefinida! Faça login.");
            router.replace("/login");
        } catch (erro) {
            toast.error(mensagemDeErro(erro, "Não foi possível redefinir a senha."));
        } finally {
            setEnviando(false);
        }
    }

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-[#F6F3E4] p-4">
            <Image src="/logo.svg" alt="Stock.io" width={300} height={100} priority />

            <div className="w-full max-w-lg rounded-3xl bg-[#171918] p-6 text-[#F6F3E4] lg:p-10">
                <h1 className="text-center text-3xl font-bold">
                    {etapa === "email" ? "Esqueceu a senha?" : "Crie uma nova senha"}
                </h1>

                {etapa === "email" ? (
                    <form onSubmit={pedirCodigo} className="mt-8 flex flex-col gap-4">
                        <p className="text-center">Digite seu e-mail para receber um código de recuperação.</p>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email"
                            aria-label="Email"
                            autoComplete="email"
                            className={campo}
                        />
                        <button type="submit" disabled={enviando} className={botao}>
                            {enviando ? "ENVIANDO..." : "ENVIAR CÓDIGO"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={redefinirSenha} className="mt-8 flex flex-col gap-4">
                        <p className="text-center">Digite o código enviado para {email}. Ele vale por 15 minutos.</p>
                        <input
                            required
                            value={codigo}
                            onChange={(e) => setCodigo(e.target.value)}
                            placeholder="Código"
                            aria-label="Código"
                            autoComplete="one-time-code"
                            className={campo}
                        />
                        <CampoSenha
                            value={novaSenha}
                            onChange={setNovaSenha}
                            placeholder="Nova senha"
                            label="Nova senha"
                            autoComplete="new-password"
                            maxLength={20}
                        />
                        <CampoSenha
                            value={confirmar}
                            onChange={setConfirmar}
                            placeholder="Confirmar senha"
                            label="Confirmar senha"
                            autoComplete="new-password"
                            maxLength={20}
                        />
                        <button
                            type="submit"
                            disabled={enviando || !codigo || !novaSenha || !confirmar}
                            className={botao}
                        >
                            {enviando ? "SALVANDO..." : "REDEFINIR SENHA"}
                        </button>
                        <button
                            type="button"
                            onClick={() => { setCodigo(""); setEtapa("email"); }}
                            className="cursor-pointer text-sm hover:underline"
                        >
                            Não recebeu? Pedir outro código
                        </button>
                    </form>
                )}

                <p className="mt-6 text-center">
                    <Link href="/login" className="text-[#A78BFA] hover:underline">Voltar para o login</Link>
                </p>
            </div>
        </main>
    );
}