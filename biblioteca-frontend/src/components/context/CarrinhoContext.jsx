import { createContext, useState, useContext } from "react";

const CarrinhoContext = createContext();

export default function CarrinhoProvider({ children }) {
    const [itens, setItens] = useState([]);

    const adicionarAoCarrinho = (livro) => {
        setItens((prev) => {
            const existe = prev.some(item => item.id_livro === livro.id_livro);
            if(existe) {
                alert('Este livro já está no seu carrinho!');
                return prev;
            }
            return [...prev, livro];
        });
    };

  const removerDoCarrinho = (idLivro) => {
    setItens((prevItens) => prevItens.filter(item => item.id_livro !== idLivro));
};

    const limparCarrinho = () => setItens([]);

    return (
        <CarrinhoContext.Provider value={{itens, adicionarAoCarrinho, removerDoCarrinho, limparCarrinho}}>
            {children}
        </CarrinhoContext.Provider>
    );
};

export function useCarrinho() {
    return useContext(CarrinhoContext);
}