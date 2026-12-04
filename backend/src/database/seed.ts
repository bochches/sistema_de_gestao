import * as bcrypt from 'bcrypt';
import { ItemCardapio, TipoItem } from '../itens-cardapio/item-cardapio.entity';
import { Papel, Usuario } from '../usuarios/usuario.entity';
import dataSource from './data-source';

async function run() {
  await dataSource.initialize();

  // Usuários
  const usuarios = dataSource.getRepository(Usuario);
  const lista = [
    { nome: 'Charles', email: 'admin@sorver.com', papel: Papel.ADMIN },
    { nome: 'Rose', email: 'funcionario@sorver.com', papel: Papel.FUNCIONARIO },
  ];
  for (const u of lista) {
    if (!(await usuarios.findOneBy({ email: u.email }))) {
      await usuarios.save(
        usuarios.create({ ...u, senhaHash: await bcrypt.hash('123456', 10) }),
      );
      console.log(`Usuário criado: ${u.email} / 123456`);
    }
  }

  // Cardápio oficial da Sorve Frios (cardápio divulgado pela loja).
  // Complementos e caldas são grátis; frutas e cremes adicionais são pagos.
  const itens = dataSource.getRepository(ItemCardapio);
  const cardapio = [
    { nome: 'P', tipo: TipoItem.TAMANHO, preco: '12.00' },
    { nome: 'M', tipo: TipoItem.TAMANHO, preco: '16.00' },
    { nome: 'G', tipo: TipoItem.TAMANHO, preco: '20.00' },
    { nome: 'Leite em pó', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Granola', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Paçoca', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Confetes', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Farinha láctea', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Leite condensado', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Banana', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Maçã', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Morango', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Calda de morango', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Calda de chocolate', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Morango extra', tipo: TipoItem.ADICIONAL, preco: '2.00' },
    { nome: 'Uva', tipo: TipoItem.ADICIONAL, preco: '2.00' },
    { nome: 'Maçã extra', tipo: TipoItem.ADICIONAL, preco: '2.00' },
    { nome: 'Ninho com Nutella', tipo: TipoItem.ADICIONAL, preco: '5.00' },
    { nome: 'Cupuaçu', tipo: TipoItem.ADICIONAL, preco: '5.00' },
  ];
  for (const i of cardapio) {
    const existente = await itens.findOneBy({ nome: i.nome, tipo: i.tipo });
    if (existente) {
      // Já existe: atualiza o preço e garante que está ativo.
      await itens.save({ ...existente, preco: i.preco, ativo: true });
    } else {
      await itens.save(itens.create(i));
    }
  }
  // Itens que saíram do cardápio são desativados (não apagados),
  // para não perder o histórico dos pedidos antigos.
  for (const antigo of await itens.find()) {
    const continua = cardapio.some(
      (i) => i.nome === antigo.nome && i.tipo === antigo.tipo,
    );
    if (!continua && antigo.ativo) {
      await itens.save({ ...antigo, ativo: false });
      console.log(`Item desativado: ${antigo.nome} (${antigo.tipo})`);
    }
  }
  console.log('Cardápio ok');

  await dataSource.destroy();
}
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
