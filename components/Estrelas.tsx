import { Star } from "lucide-react";

type EstrelasProps = {
    nota: number;
    onChange?: (nota: number) => void;
    className?: string;
};

export default function Estrelas({
    nota,
    onChange,
    className = "h-6 w-6",
}: EstrelasProps) {
    return (
        <div
            role={onChange ? "group" : "img"}
            aria-label={`${nota.toFixed(1)} de 5 estrelas`}
            className="flex shrink-0 gap-1"
        >
            {[1, 2, 3, 4, 5].map((valor) => {
                const preenchimento = Math.min(Math.max(nota - (valor - 1), 0), 1) * 100;

                const estrela = (
                    <span key={valor} className="relative block">
                        <Star aria-hidden="true" className={`${className} text-gray-500`} />
                        {preenchimento > 0 && (
                            <Star
                                aria-hidden="true"
                                className={`${className} absolute left-0 top-0 fill-[#FFE500] text-[#FFE500]`}
                                style={{ clipPath: `inset(0 ${100 - preenchimento}% 0 0)` }}
                            />
                        )}
                    </span>
                );

                if (!onChange) return estrela;

                return (
                    <button
                        key={valor}
                        type="button"
                        aria-label={`Avaliar com ${valor} ${
                            valor === 1 ? "estrela" : "estrelas"
                        }`}
                        aria-pressed={valor === nota}
                        onClick={() => onChange(valor)}
                        className="cursor-pointer transition hover:scale-110"
                    >
                        {estrela}
                    </button>
                );
            })}
        </div>
    );
}