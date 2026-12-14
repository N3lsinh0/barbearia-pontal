# Barbearia Pontal — app de agendamento

App mobile (só celular, sem layout de site) em arquivo único: `index.html` + `manifest.json` + `logo.png`.

- Serviços sem valores: Corte, Corte + Barba.
- Barbeiros: Adriano, Gustavo, Felipe.
- Segunda a sábado 9h30–20h, segunda até 17h, domingo fechado; slots de 30 min.
- Cliente agenda; horário ocupado ou em pausa some da lista.
- Cada barbeiro tem login próprio, vê só a agenda dele, recebe aviso dentro do
  app (banner + Notification API se autorizar) quando alguém agenda com ele,
  marca cliente manualmente, cancela e bloqueia pausa/almoço do dia.

## Backend

Reutiliza o projeto Firebase do Crafteiro (a config web já está embutida no
`index.html`, igual ao Crafteiro). Coleções novas, prefixadas:

- `barbearia_agendamentos` — { barbeiro, servico, data (AAAA-MM-DD), hora (HH:MM), cliente, origem: cliente|manual, criadoEm }
- `barbearia_pausas` — { barbeiro, data, inicio, fim }
- `barbearia_config` — doc `senhas` com a senha de cada barbeiro

### Senha dos barbeiros (escolha feita)

Senha inicial **1234** para os três. Ao trocar a senha na agenda, o app grava
em `barbearia_config/senhas` (vale em qualquer aparelho) e também guarda uma
cópia no aparelho. Se a regra do Firestore ainda não liberar a coleção, o
login continua funcionando com a senha inicial/local e o app avisa que a
senha nova ficou salva só naquele aparelho. É uma senha simples de balcão,
não é login de verdade do Firebase Auth — serve para separar as agendas.

### Regra do Firestore a adicionar (obrigatório para funcionar)

No console do Firebase (projeto do Crafteiro) → Firestore Database → Regras,
adicionar dentro do `match /databases/{database}/documents`:

```
match /barbearia_agendamentos/{doc} {
  allow read, create, delete: if true;
  allow update: if false;
}
match /barbearia_pausas/{doc} {
  allow read, create, delete: if true;
  allow update: if false;
}
match /barbearia_config/{doc} {
  allow read, write: if true;
}
```

Sem isso, o app mostra erro claro de "permissão negada" ao buscar horários
ou agendar. (Regra aberta porque o cliente agenda sem login, igual ao
modelo atual; se um dia quiserem fechar, dá para migrar para Firebase Auth.)

## Como publicar (quando o Nelsinho autorizar)

1. Criar repositório **privado** novo no GitHub (ex.: `barbearia-pontal`) e
   subir `index.html`, `manifest.json` e `logo.png` na raiz.
2. Na Vercel (mesma conta do Crafteiro), criar projeto novo importando esse
   repositório — sem build, é site estático.
3. Adicionar a regra do Firestore acima.
4. Gerar o APK (TWA/Bubblewrap, igual ao Crafteiro) apontando para o domínio
   da Vercel, com a logo como ícone. Guardar a chave de assinatura.

Nada foi publicado ainda — arquivos só locais em `~/workspace/barbearia-pontal/`.

## Funcionalidades adicionadas em 14/12/2026

- Histórico de clientes dia a dia (anterior/próximo/calendário) + busca por
  nome; cada barbeiro vê só os dele, Nelsinho (login mestre) vê todos.
- Telefone/WhatsApp opcional do cliente no agendamento (cliente e manual).
- Lembrete 1h antes neste aparelho (app aberto + notificação autorizada;
  não é push de servidor) e botão WhatsApp na agenda com mensagem pronta.
- Lista de espera (`barbearia_espera`): cliente entra pelo app; ao cancelar
  um agendamento, o barbeiro/Nelsinho é avisado e pode chamar no WhatsApp.
- Caixa dia/semana/mês + comissão com % configurável por barbeiro
  (`barbearia_config/comissoes`, padrão sem % até definirem). Valores
  internos corte 30 / corte+barba 45 — só na área do barbeiro, nunca na
  tela do cliente.
- Foto do corte no histórico (`barbearia_fotos`, base64 comprimido no
  navegador, máx. ~800px JPEG, abaixo do limite de 1MB/doc).
- Avaliação 1–5 estrelas (`barbearia_avaliacoes`) com média por barbeiro.
- Clube de assinatura/fidelidade NÃO implementado (aguardando decisão).

### Regras Firestore PENDENTES (adicionar no console)

Dentro do `match /databases/{database}/documents`, além das existentes:

```
match /barbearia_espera/{doc} {
  allow read, create, delete: if true;
  allow update: if false;
}
match /barbearia_avaliacoes/{doc} {
  allow read, create, delete: if true;
  allow update: if false;
}
match /barbearia_fotos/{doc} {
  allow read, create, delete: if true;
  allow update: if false;
}
```

Sem essas regras, lista de espera, avaliações e foto mostram erro claro de
permissão no app; o resto continua funcionando.
