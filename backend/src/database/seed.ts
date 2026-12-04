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

  // Cardápio (preços de exemplo: ajustar com o Charles)
  const itens = dataSource.getRepository(ItemCardapio);
  const cardapio = [
    { nome: 'P', tipo: TipoItem.TAMANHO, preco: '10.00' },
    { nome: 'M', tipo: TipoItem.TAMANHO, preco: '15.00' },
    { nome: 'G', tipo: TipoItem.TAMANHO, preco: '20.00' },
    { nome: 'Leite', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Granola', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Farinha láctea', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Banana', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Leite condensado', tipo: TipoItem.COMPLEMENTO, preco: '0.00' },
    { nome: 'Morango', tipo: TipoItem.ADICIONAL, preco: '3.00' },
    { nome: 'Creme', tipo: TipoItem.ADICIONAL, preco: '3.00' },
  ];
  for (const i of cardapio) {
    if (!(await itens.findOneBy({ nome: i.nome, tipo: i.tipo }))) {
      await itens.save(itens.create(i));
    }
  }
  console.log('Cardápio ok');

  await dataSource.destroy();
}
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
