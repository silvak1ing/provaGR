// Importação dos componentes do bootstrap
import FloatingLabel from "react-bootstrap/FloatingLabel";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Image from "react-bootstrap/Image";
import Card from "react-bootstrap/Card";
import ListGroup from "react-bootstrap/ListGroup";

// Importando a função useform do pacote hook-form
import { useForm, useFieldArray } from "react-hook-form";

// Importando o hook de produtos
import {
  useListaCategorias,
  useInserirProduto,
  useBuscarProdutoPorId,
  useAtualizarProduto,
  useInserirVariacao,
  useAtualizarVariacao,
  useDeletaVariacao,
} from "../../hooks/useProdutos";

// Navigate - transitar entre páginas, params - pegar o id fornecido na url
import { useNavigate, useParams } from "react-router-dom";

// UseState- monitar variáveis e useffect pra realizar algo quando o componente carregar
import { useState, useEffect } from "react";

// Componente para gerenciar uma única variação
const FormularioVariacao = ({ produtoId, variacao, onSave, onDelete }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: variacao || {
      nome: '',
      tamanho: '',
      peso: '',
      material: '',
      quantidade: 0,
      sku: '',
      estoque_minimo: 0,
      estoque_maximo: 0,
    }
  });
  const { inserirVariacao } = useInserirVariacao();
  const { atualizarVariacao } = useAtualizarVariacao();

  const onSubmit = async (data) => {
    const dataToSave = { ...data, produto_id: produtoId, quantidade: Number(data.quantidade), estoque_minimo: Number(data.estoque_minimo), estoque_maximo: Number(data.estoque_maximo) };
    if (variacao && variacao.id) {
      await atualizarVariacao(dataToSave, variacao.id);
      alert("Variação atualizada com sucesso!");
    } else {
      await inserirVariacao(dataToSave);
      alert("Variação cadastrada com sucesso!");
    }
    onSave();
  };

  return (
    <Card className="mb-3">
      <Card.Header>Variação: {variacao?.nome || 'Nova Variação'}</Card.Header>
      <Card.Body>
        <Form onSubmit={handleSubmit(onSubmit)}>
          <Row>
            <Col md={6}>
              <FloatingLabel controlId={`FI-VAR-NOME-${variacao?.id}`} label="Nome da Variação" className="mb-3">
                <Form.Control type="text" {...register("nome", { required: "O nome da variação é obrigatório" })} />
                {errors.nome && <p className="error"> {errors.nome.message} </p>}
              </FloatingLabel>
            </Col>
            <Col md={6}>
              <FloatingLabel controlId={`FI-VAR-SKU-${variacao?.id}`} label="SKU da Variação" className="mb-3">
                <Form.Control type="text" {...register("sku", { required: "O SKU da variação é obrigatório" })} />
                {errors.sku && <p className="error"> {errors.sku.message} </p>}
              </FloatingLabel>
            </Col>
          </Row>
          <Row>
            <Col md={6}>
              <FloatingLabel controlId={`FI-VAR-TAMANHO-${variacao?.id}`} label="Tamanho" className="mb-3">
                <Form.Control type="text" {...register("tamanho")} />
              </FloatingLabel>
            </Col>
            <Col md={6}>
              <FloatingLabel controlId={`FI-VAR-PESO-${variacao?.id}`} label="Peso" className="mb-3">
                <Form.Control type="text" {...register("peso")} />
              </FloatingLabel>
            </Col>
          </Row>
          <Row>
            <Col md={6}>
              <FloatingLabel controlId={`FI-VAR-MATERIAL-${variacao?.id}`} label="Material/Particularidade" className="mb-3">
                <Form.Control type="text" {...register("material")} />
              </FloatingLabel>
            </Col>
            <Col md={6}>
              <FloatingLabel controlId={`FI-VAR-QTD-${variacao?.id}`} label="Quantidade em Estoque" className="mb-3">
                <Form.Control type="number" {...register("quantidade", { valueAsNumber: true, min: 0 })} />
                {errors.quantidade && <p className="error"> {errors.quantidade.message} </p>}
              </FloatingLabel>
            </Col>
          </Row>
          <Row>
            <Col md={6}>
              <FloatingLabel controlId={`FI-VAR-MIN-${variacao?.id}`} label="Estoque Mínimo" className="mb-3">
                <Form.Control type="number" {...register("estoque_minimo", { valueAsNumber: true, min: 0 })} />
                {errors.estoque_minimo && <p className="error"> {errors.estoque_minimo.message} </p>}
              </FloatingLabel>
            </Col>
            <Col md={6}>
              <FloatingLabel controlId={`FI-VAR-MAX-${variacao?.id}`} label="Estoque Máximo" className="mb-3">
                <Form.Control type="number" {...register("estoque_maximo", { valueAsNumber: true, min: 0 })} />
                {errors.estoque_maximo && <p className="error"> {errors.estoque_maximo.message} </p>}
              </FloatingLabel>
            </Col>
          </Row>
          <Button variant="success" type="submit" className="me-2">
            {variacao?.id ? "Atualizar Variação" : "Cadastrar Variação"}
          </Button>
          {variacao?.id && (
            <Button variant="danger" onClick={() => onDelete(variacao.id)}>
              Excluir Variação
            </Button>
          )}
        </Form>
      </Card.Body>
    </Card>
  );
};

const FormularioProduto = (props) => {
  // IMPORTAÇÃO DAS FUNÇÕES VINDAS DO HOOK USEPRODUTOS
  const { inserirProduto } = useInserirProduto();
  const { buscarProdutoPorId } = useBuscarProdutoPorId();
  const { atualizarProduto } = useAtualizarProduto();
  const { deletarVariacao } = useDeletaVariacao();

  // Guardando o id do produto vindo da url
  const { id } = useParams();

  // Navigate para trocar de paginas
  const navigate = useNavigate();

  // Estados para gerenciar as variações
  const [variacoes, setVariacoes] = useState([]);
  const [produtoCarregado, setProdutoCarregado] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm();

  // Lista de categorias
  const cates = useListaCategorias();

  // Variavel de produto sem imagem
  const linkImagem =
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSA13yHQQqIo0itjIvx5np_T1BJcqtKSwErqQ&s";

  //Variavel pra armazenar o link da imagem, vindo do input
  const imagemAtual = watch("imagemUrl");

  // Função para recarregar as variações após uma operação de CRUD
  const recarregarVariacoes = async (produtoId) => {
    if (produtoId) {
      const produto = await buscarProdutoPorId(produtoId);
      setVariacoes(produto.variacoes || []);
    }
  };

  // CASO O FORMULÁRIO SEJA DE EDIÇÃO, BUSCAR O PRODUTO ID
  useEffect(() => {
    async function fetchProduto() {
      if (props.page === "editar" && id && !produtoCarregado) {
        try {
          const produto = await buscarProdutoPorId(id);
          console.log(produto);

          if (produto) {
            reset({
              nome: produto.nome,
              descricao: produto.descricao,
              categoria: produto.categoria,
              imagemUrl: produto.imagemUrl,
              estoque_minimo: produto.estoque_minimo,
              estoque_maximo: produto.estoque_maximo,
            });
            setVariacoes(produto.variacoes || []);
            setProdutoCarregado(true);
          }
        } catch (erro) {
          console.log(("Erro ao buscar o produto:", erro));
          alert("Produto não encontrado");
          navigate("/home");
        }
      }
    }
    fetchProduto();
  }, [props.page, id, produtoCarregado, buscarProdutoPorId, reset, navigate]);

  // FUNÇÕES QUE LIDAM COM O SUCESSO OU ERRO DO FORMULÁRIO
  const onSubmit = async (data) => {
    console.log("Dados:", data);
    const produtoData = {
      ...data,
      estoque_minimo: Number(data.estoque_minimo),
      estoque_maximo: Number(data.estoque_maximo),
    };

    if (props.page === "cadastro") {
      const novoProduto = await inserirProduto(produtoData);
      alert("Produto cadastrado com sucesso. Agora cadastre as variações.");
      navigate(`/produtos/editar/${novoProduto.id}`);
    } else {
      await atualizarProduto(produtoData, id);
      alert("Produto atualizado com sucesso");
      navigate("/produtos");
    }
  };

  const onError = (errors) => {
    console.log("Erros:", errors);
  };

  const handleDeleteVariacao = async (variacaoId) => {
    if (window.confirm("Tem certeza que deseja excluir esta variação?")) {
      await deletarVariacao(variacaoId);
      alert("Variação excluída com sucesso!");
      recarregarVariacoes(id);
    }
  };

  return (
    <div className="text-center">
      <Form className="mt-3 w-full" onSubmit={handleSubmit(onSubmit, onError)}>
        <Row>
          <Col md={12} lg={6}>
            {/* Caixinha de Nome */}
            <FloatingLabel controlId="FI-NOME" label="Nome do Produto Base" className="mb-5">
              <Form.Control
                type="text"
                {...register("nome", {
                  required: "O nome é obrigatório",
                  minLength: {
                    value: 2,
                    message: "O nome deve ter pelo menos dois caracteres",
                  },
                  maxLength: {
                    value: 50,
                    message: "O nome deve ter no máximo 50 caracteres",
                  },
                })}
              ></Form.Control>
              {errors.nome && <p className="error"> {errors.nome.message} </p>}
            </FloatingLabel>
            {/* Fim de caixinha de Nome */}

            {/* Caixinha de descrição */}
            <FloatingLabel
              controlId="FI-DESCRICAO"
              label="Descrição do Produto Base"
              className="mb-5"
            >
              <Form.Control
                as="textarea"
                style={{ height: '100px' }}
                {...register("descricao", {
                  required: "A descrição é obrigatória",
                  minLength: {
                    value: 2,
                    message: "A descrição deve ter pelo menos dois caracteres",
                  },
                  maxLength: {
                    value: 200,
                    message: "A descrição deve ter no máximo 200 caracteres",
                  },
                })}
              ></Form.Control>
              {errors.descricao && (
                <p className="error"> {errors.descricao.message} </p>
              )}
            </FloatingLabel>
            {/* Fim de caixinha de descrição */}

            {/* Caixinha de categoria */}
            <FloatingLabel
              controlId="FI-CATEGORIAS"
              label="Categoria"
              className="mb-5"
            >
              <Form.Select
                {...register("categoria", {
                  validate: (value) => value !== "0" || "Escolha uma categoria",
                })}
              >
                <option value="0"> Escolha uma categoria </option>
                {cates.map((cat) => (
                  <option
                    key={cat.id}
                    value={cat.nome}
                    // compara qual é a opção que ele deve deixar selecionada
                    defaultValue = {
                      props.page === "editar" && watch("categoria") === cat.nome
                      }>
                        {cat.nome}
                  </option>
                ))}
              </Form.Select>
              {errors.categoria && (
                <p className="error"> {errors.categoria.message} </p>
              )}
            </FloatingLabel>
            {/* Fim de caixinha de categoria */}

            {/* Caixinha de estoque mínimo */}
            <FloatingLabel controlId="FI-ESTOQUE-MIN" label="Estoque Mínimo (Geral)" className="mb-5">
              <Form.Control
                type="number"
                {...register("estoque_minimo", {
                  required: "O estoque mínimo é obrigatório",
                  min: {
                    value: 0,
                    message: "O estoque mínimo não pode ser negativo",
                  },
                  valueAsNumber: true
                })}
              ></Form.Control>
              {errors.estoque_minimo && <p className="error"> {errors.estoque_minimo.message} </p>}
            </FloatingLabel>
            {/* Fim de caixinha de estoque mínimo */}

            {/* Caixinha de estoque máximo */}
            <FloatingLabel controlId="FI-ESTOQUE-MAX" label="Estoque Máximo (Geral)" className="mb-5">
              <Form.Control
                type="number"
                {...register("estoque_maximo", {
                  required: "O estoque máximo é obrigatório",
                  min: {
                    value: 0,
                    message: "O estoque máximo não pode ser negativo",
                  },
                  valueAsNumber: true
                })}
              ></Form.Control>
              {errors.estoque_maximo && <p className="error"> {errors.estoque_maximo.message} </p>}
            </FloatingLabel>
            {/* Fim de caixinha de estoque máximo */}

          </Col>
          <Col md={12} lg={6}>
            {/* Caixinha de imagem */}
            <Form.Group controlId="FI-IMAGEM" className="mb-5">
              <FloatingLabel
                controlId="FI-IMAGEM-LINK"
                label="Link da imagem"
                className="mb-5"
              >
                <Form.Control
                  type="url"
                  {...register("imagemUrl", {
                    required: "O link é obrigatório",
                    pattern: {
                      value: /^(http|https):\/\/[^ "]+$/,
                      message: "Insira um link válido",
                    },
                  })}
                ></Form.Control>
                {errors.imagemUrl && (
                  <p className="error"> {errors.imagemUrl.message}</p>
                )}
              </FloatingLabel>
              <Image
                width={200}
                height={200}
                rounded
                src={imagemAtual == "" ? linkImagem : imagemAtual}
              />
            </Form.Group>
            {/* Fim de caixinha de imagem */}
          </Col>
        </Row>
        {/* Botão para envio do formulário */}
        <Button variant="primary" size="lg" type="submit" className="mb-5">
          {props.page === "editar" ? "Atualizar Produto Base" : "Cadastrar Produto Base"}
        </Button>
      </Form>

      {props.page === "editar" && id && (
        <div className="mt-5">
          <h2>Gerenciar Variações</h2>
          <hr />
          {variacoes.map((variacao) => (
            <FormularioVariacao
              key={variacao.id}
              produtoId={id}
              variacao={variacao}
              onSave={() => recarregarVariacoes(id)}
              onDelete={handleDeleteVariacao}
            />
          ))}
          <h3 className="mt-4">Adicionar Nova Variação</h3>
          <FormularioVariacao
            produtoId={id}
            onSave={() => recarregarVariacoes(id)}
            onDelete={() => {}}
          />
        </div>
      )}
    </div>
  );
};

export default FormularioProduto;
