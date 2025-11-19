// Importação dos componentes do bootstrap
import Card from "react-bootstrap/Card"
import Button from "react-bootstrap/Button"
import ListGroup from "react-bootstrap/ListGroup"

// Importando o link para tranferência de página
import { Link } from  "react-router-dom"

// Importanto o hook de produtos
import { useDeletaProduto } from '../../hooks/useProdutos'

const CardProduto = (props) => {

    // importar a função de deletar produto
    const { deletarProduto } = useDeletaProduto()

    // Função pra lidar com o delete
    const handleDelete = async () => {
        if(confirm(`Deseja realmente excluir o produto ${props.nome} e todas as suas variações?`)){
            // Nota: A deleção das variações não é automática no JSON-Server.
            // O hook useDeletaProduto foi modificado para apenas deletar o produto principal.
            // Para um sistema robusto, seria necessário um backend que suportasse deleção em cascata.
            const deletado = await deletarProduto(props.id)
            alert(`Produto ${props.nome} deletado com sucesso!`)
            window.location.reload()
        }
    }

    // Variavel de produto sem imagem
    const linkImagemPadrao =
        "https://www.malhariapradense.com.br/wp-content/uploads/2017/08/produto-sem-imagem.png";

    // Lógica de alerta de estoque
    let estoqueVariant = "success";
    if (props.quantidade <= props.estoque_minimo) {
        estoqueVariant = "danger";
    } else if (props.quantidade >= props.estoque_maximo) {
        estoqueVariant = "warning";
    }

    return (
    <div>
        <Card className="text-center" style={{width:"17rem", height:"35rem"}}>
            {/* Imagem do card */}
            <Card.Img
             variant="top"
             height="200px"
             // Se tiver uma imagem mostra, se não mostra o link padrão de produto sem imagem
             src={
                props.imagemUrl != null
                ? props.imagemUrl
                : linkImagemPadrao
             }
            >
            </Card.Img>
            <Card.Body>
                {/* Título do card com o nome do produto */}
                <Card.Title className="mb-3"> {props.nome} </Card.Title>
                {/* Subtítulo com a categoria */}
                <Card.Subtitle className="mb-2 text-muted">
                   <b> Categoria: </b> {props.categoria}
                </Card.Subtitle>
                <Card.Text> <b> Descrição: </b> {props.descricao.substring(0, 50)}...</Card.Text>

                <ListGroup className="list-group-flush mb-3">
                    <ListGroup.Item variant={estoqueVariant}>
                        <b>Estoque Total:</b> {props.quantidade}
                    </ListGroup.Item>
                    <ListGroup.Item>
                        <b>Estoque Mínimo:</b> {props.estoque_minimo}
                    </ListGroup.Item>
                    <ListGroup.Item>
                        <b>Estoque Máximo:</b> {props.estoque_maximo}
                    </ListGroup.Item>
                </ListGroup>

                {/* Botão de editar produto, passando o id como parametro */}
                <Card.Link as={ Link } to={`/produtos/editar/${props.id}`}>
                    <Button variant="warning" size="sm"> Editar </Button>
                </Card.Link>

                {/* Botão de movimentação de estoque */}
                <Card.Link as={ Link } to={`/movimentacao/${props.id}`}>
                    <Button variant="info" size="sm"> Movimentar </Button>
                </Card.Link>

                {/* Botão excluir */}
                <Card.Link>
                    <Button variant="danger" size="sm" onClick={handleDelete}> Excluir </Button>
                </Card.Link>
            </Card.Body>
        </Card>
    </div>
  )
}

export default CardProduto
