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
                const estrela = (
                    <Star
                        key={valor}
                        aria-hidden="true"
                        className={`${className} ${
                            valor <= Math.round(nota)
                                ? "fill-[#FFE500] text-[#FFE500]"
                                : "text-gray-500"
                        }`}
                    />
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