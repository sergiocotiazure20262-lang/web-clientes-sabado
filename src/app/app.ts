import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-root',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPaginationModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

    //Instanciar a biblioteca HTTP CLIENT
    http = inject(HttpClient);

    //Variável para guardar o endereço da aplicação backend
    apiUrl = 'http://localhost:8081/api/clientes';

    //Variável para armazenar os clientes obtidos da API
    clientes = signal<any[]>([]); //array (lista de objetos)

    //Variável para armazenar a mensagem que será exibida na página HTML
    mensagem = signal<string>('');

    //Variável para guardar o número da página acessada
    pagina: number = 1;

    //criando o objeto para capturar o formulário de cadastro
    formCadastro = new FormGroup({
      nome : new FormControl(''), //campo 'nome'
      email : new FormControl(''), //campo 'email'
      telefone : new FormControl(''), //campo 'telefone'
      tipo : new FormControl('') //campo 'tipo'
    });

    //criando um objeto para capturar o formulário de edição
    formEdicao = new FormGroup({
      id : new FormControl(''), //guardar o ID do cliente
      nome : new FormControl(''), //campo 'nome'
      email : new FormControl(''), //campo 'email'
      telefone : new FormControl(''), //campo 'telefone'
      tipo : new FormControl('') //campo 'tipo'
    });

    //função reservada do Angular que será executada quando a página abrir
    ngOnInit() {
      //Chamando o serviço da API para consulta de clientes
      this.http.get(this.apiUrl + '/consultar')
        .subscribe((response) => {
            //guardar a listagem de clientes obtidos
            this.clientes.set(response as any[]);
        });
    }

    //função que irá enviar os dados capturados do formulário para a API do backend
    //essa função será chamada quando o usuário clicar no botão 'submit' do formulário
    cadastrar() {      
      //Capturar os campos do formulário
      const form = this.formCadastro.value;
      //Enviando os dados para a API
      this.http.post(this.apiUrl + '/criar', form, { responseType: 'text' })
        .subscribe((response) => { //capturando a resposta da API
          this.mensagem.set(response); //Exibir a mensagem obtida da API
          this.formCadastro.reset(); //Limpar os campos do formulário
          this.ngOnInit(); //recarregando a consulta
        });
    }

    //função para receber o ID do cliente selecionado e então fazer uma
    //chamada para o ENDPOINT de exclusão da API
    excluir(id: number) {
      if(confirm('Deseja realmente excluir o cliente selecionado?')) {
        //Fazendo uma chamada para o serviço de exclusão da API
        this.http.delete(this.apiUrl + '/excluir/' + id, { responseType : 'text' })
          .subscribe((response) => {
            this.mensagem.set(response); //Exibir a mensagem obtida da API
            this.ngOnInit(); //executando a consulta novamente
          })
      }
    }

    //função para buscar os dados do cliente na API através do ID
    obterDados(id : number) {

      this.formEdicao.reset(); //limpar o formulário

      //Fazendo uma chamada na API para consultar 1 cliente através do ID
      this.http.get(this.apiUrl + '/obter/' + id)
        .subscribe((response: any) => {

          //Preencher o formulário de edição com os dados do cliente
          this.formEdicao.patchValue({
            id : response.id,
            nome : response.nome,
            email : response.email,
            telefone : response.telefone,
            tipo : response.tipo
          });

        });
    }

    //Função para atualizar os dados do cliente na API
    atualizar() {
      
      //Pegando o id do cliente que será atualizado
      const id = this.formEdicao.value.id;

      //Fazendo uma requisição HTTP PUT para o endpoint de edição da API de clientes
      this.http.put(this.apiUrl + "/atualizar/" + id, this.formEdicao.value, { responseType : 'text' })
        .subscribe((response) => {
          this.mensagem.set(response); //exibir mensagem na página
          this.ngOnInit(); //fazendo uma nova consulta
        });
    }

    //função auxiliar para o componente de paginação
    pageChange(event: any) {
      this.pagina = event;
    }

}
